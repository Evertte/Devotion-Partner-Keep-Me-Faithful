-- A manual split of a trio creates two linked drafts. Participants see only
-- their own draft and confirmation. Both rooms change in one transaction.
create table devotion_private.match_rounds (
  pair_id uuid primary key references public.pairs,
  round_id uuid not null
);
create index same_round on devotion_private.match_rounds(round_id);
alter table devotion_private.match_rounds enable row level security;
revoke all on devotion_private.match_rounds from public,anon,authenticated;

-- The caller holds the group lock for the whole roster transaction.
create function devotion_private.assignment(g uuid, people uuid[], stamp timestamptz,
  draft_round uuid default null) returns uuid language plpgsql set search_path = '' as $$
declare p uuid;
begin
  if cardinality(people) not in (2,3) or
    (select count(*) from public.group_members where group_id=g and left_at is null
      and user_id=any(people))<>cardinality(people) then raise exception 'Invalid assignment'; end if;
  insert into public.pairs(group_id,created_at,started_at)
    values(g,stamp,case when draft_round is null then stamp end) returning id into p;
  insert into public.pair_members(pair_id,user_id,is_third)
    select p,person,person=people[3] is true from unnest(people) person;
  if draft_round is null then
    insert into public.chats(pair_id) values(p);
  else
    insert into devotion_private.match_rounds values(p,draft_round);
  end if;
  return p;
end $$;

-- Active pairs and pending proposals reserve participants separately.
create function devotion_private.roster(g uuid)
returns table(person uuid, joined timestamptz, assignment uuid, extra boolean, draft uuid)
language sql stable set search_path = '' as $$
  with assigned as (
    select m.user_id,p.id,m.is_third,p.started_at from public.pairs p
    join public.pair_members m on m.pair_id=p.id where p.group_id=g and p.ended_at is null
  )
  select gm.user_id,gm.joined_at,a.id,a.is_third,d.id from public.group_members gm
    left join assigned a on a.user_id=gm.user_id and a.started_at is not null
    left join assigned d on d.user_id=gm.user_id and d.started_at is null
    where gm.group_id=g and gm.left_at is null
$$;

create function devotion_private.rematch(g uuid, stamp timestamptz) returns void
language plpgsql set search_path = '' as $$
declare
  loose uuid[]; trio uuid; base uuid[]; spare uuid; keep uuid;
begin
  -- Every draft was proposed against a particular roster and method.
  update public.pairs set ended_at=stamp where group_id=g and started_at is null and ended_at is null;
  if not exists(select from public.groups where id=g and mode='auto') then return; end if;

  select array_agg(person order by joined,person) into loose from devotion_private.roster(g)
    where assignment is null;
  if loose is null then return; end if;
  select assignment,person into trio,spare from devotion_private.roster(g) where extra;
  if trio is not null and cardinality(loose)%2=1 then
    select array_agg(person) into base from devotion_private.roster(g)
      where assignment=trio and not extra;
    update public.pairs set ended_at=stamp where id=trio;
    perform devotion_private.assignment(g,base,stamp);
    loose:=array_prepend(spare,loose);
  end if;
  while cardinality(loose)>=2 loop
    perform devotion_private.assignment(g,loose[1:2],stamp);
    loose:=loose[3:];
  end loop;
  if cardinality(loose)=1 then
    -- Pick a stable two-person base. Other rooms are untouched.
    select id into keep from public.pairs where group_id=g and ended_at is null
      and started_at is not null order by started_at,id limit 1;
    if keep is not null then
      select array_agg(user_id) into base from public.pair_members where pair_id=keep;
      update public.pairs set ended_at=stamp where id=keep;
      perform devotion_private.assignment(g,base||loose,stamp);
    end if;
  end if;
end $$;

create function devotion_private.on_join() returns trigger language plpgsql set search_path = '' as $$
begin
  perform devotion_private.rematch(new.group_id,new.joined_at);
  return new;
end $$;
create trigger match_on_join after insert on public.group_members
  for each row execute function devotion_private.on_join();

create function public.leave_group(p_group_id uuid,p_membership_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare actor uuid:=auth.uid(); stamp timestamptz; old_pair uuid; remaining uuid[];
begin
  perform 1 from public.groups where id=p_group_id and admin_id<>actor for update;
  if not found then raise exception 'Cannot leave group'; end if;
  if not exists(select from public.group_members where group_id=p_group_id and user_id=actor
      and id=p_membership_id) then raise exception 'Membership unavailable'; end if;
  select assignment into old_pair from devotion_private.roster(p_group_id) where person=actor;
  stamp:=devotion_private.server_time();
  update public.group_members set left_at=stamp where id=p_membership_id and left_at is null;
  if not found then return; end if;
  update public.invites set revoked_at=stamp where group_id=p_group_id and issuer_id=actor
    and revoked_at is null;
  if old_pair is not null then
    update public.pairs set ended_at=stamp where id=old_pair;
    select array_agg(user_id) into remaining from public.pair_members
      where pair_id=old_pair and user_id<>actor;
    if cardinality(remaining)=2 then
      perform devotion_private.assignment(p_group_id,remaining,stamp);
    end if;
  end if;
  perform devotion_private.rematch(p_group_id,stamp);
end $$;

create function public.set_matching(p_group_id uuid,p_mode text) returns void
language plpgsql security definer set search_path = '' as $$
declare previous text;
begin
  select mode into previous from public.groups where id=p_group_id and admin_id=auth.uid() for update;
  if not found then raise exception 'Admin required'; end if;
  if previous=p_mode then return; end if;
  update public.groups set mode=p_mode where id=p_group_id;
  perform devotion_private.rematch(p_group_id,devotion_private.server_time());
end $$;

-- Return eligible people only, never another assignment or draft ID.
create function public.match_options(p_group_id uuid) returns table(user_id uuid)
language sql stable security definer set search_path = '' as $$
  with roster as (select * from devotion_private.roster(p_group_id)),
  shape as (
    select count(*)%2=1 as odd,
      not exists(select from public.pair_members m join public.pairs p on p.id=m.pair_id
        where p.group_id=p_group_id and p.ended_at is null and is_third) as no_trio
    from roster
  )
  select other.person from roster me cross join roster other cross join shape
  where me.person=auth.uid() and other.person<>me.person and me.draft is null and other.draft is null
    and exists(select from public.groups where id=p_group_id and mode='manual')
    and (
      (me.assignment is null and other.assignment is null)
      or (not odd and ((me.extra and other.assignment is null) or (other.extra and me.assignment is null)))
      or (odd and no_trio and (me.assignment is null or other.assignment is null
        or me.assignment=other.assignment))
    )
$$;

create function public.pending_match(p_group_id uuid)
returns table(pair_id uuid,user_id uuid,confirmed boolean)
language sql stable security definer set search_path = '' as $$
  select p.id,other.user_id,me.confirmed_at is not null
    from public.pairs p join public.pair_members me on p.id=me.pair_id
    join public.pair_members other on p.id=other.pair_id
    where p.group_id=p_group_id and p.started_at is null and p.ended_at is null
      and me.user_id=auth.uid() and devotion_private.in_group(p_group_id)
$$;

create function public.propose_match(p_group_id uuid,p_partners uuid[]) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid:=auth.uid(); people uuid[]:=array_prepend(actor,p_partners);
  stamp timestamptz; batch uuid:=gen_random_uuid(); base uuid[]; spare uuid; current_pair uuid;
  draft_id uuid;
begin
  perform 1 from public.groups where id=p_group_id and mode='manual' for update;
  if not found or not devotion_private.in_group(p_group_id) then raise exception 'Group unavailable'; end if;
  select m.pair_id into draft_id from public.pending_match(p_group_id) m group by m.pair_id
    having count(*)=cardinality(people) and bool_and(m.user_id=any(people));
  if found then return draft_id; end if;
  if cardinality(people) not in (2,3) or (select count(*) from public.match_options(p_group_id)
      where user_id=any(p_partners))<>cardinality(people)-1 then raise exception 'Match unavailable'; end if;
  stamp:=devotion_private.server_time();
  if cardinality(people)=2 then
    select assignment into current_pair from devotion_private.roster(p_group_id)
      where person=any(people) and assignment is not null;
    if found then
      -- Only the designated third may split off. The other two confirm their
      -- own new room as part of the same round.
      if not exists(select from devotion_private.roster(p_group_id)
          where person=any(people) and extra) then raise exception 'Keep existing partners'; end if;
      select array_agg(person) into base from devotion_private.roster(p_group_id)
        where assignment=current_pair and not extra;
      perform devotion_private.assignment(p_group_id,base,stamp,batch);
    end if;
  else
    if (select count(*)%2=0 from devotion_private.roster(p_group_id))
      or exists(select from public.pairs p join public.pair_members m on p.id=m.pair_id
        where p.group_id=p_group_id and p.ended_at is null and m.is_third)
    then raise exception 'Trio unavailable'; end if;
    select assignment into current_pair from devotion_private.roster(p_group_id)
      where person=any(people) and assignment is not null;
    if found then
      select array_agg(person) into base from devotion_private.roster(p_group_id)
        where assignment=current_pair;
      select person into spare from devotion_private.roster(p_group_id)
        where person=any(people) and assignment is null;
      if not (base <@ people) or spare is null then raise exception 'Keep existing partners'; end if;
      people:=array_append(base,spare);
    end if;
  end if;
  return devotion_private.assignment(p_group_id,people,stamp,batch);
end $$;

create function public.confirm_match(p_pair_id uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
declare g uuid; stamp timestamptz; drafts uuid[]; people uuid[];
begin
  select p.group_id into g from public.pairs p join public.pair_members m on p.id=m.pair_id
    where p.id=p_pair_id and m.user_id=auth.uid();
  perform 1 from public.groups where id=g for update;
  if not found or not devotion_private.in_group(g) then raise exception 'Match unavailable'; end if;
  if devotion_private.in_pair(p_pair_id) then return true; end if;
  if not exists(select from public.pending_match(g) where pair_id=p_pair_id) then
    raise exception 'Match unavailable';
  end if;
  stamp:=devotion_private.server_time();
  update public.pair_members set confirmed_at=stamp where pair_id=p_pair_id and user_id=auth.uid()
    and confirmed_at is null;
  select array_agg(pair_id) into drafts from devotion_private.match_rounds where round_id=
    (select round_id from devotion_private.match_rounds where pair_id=p_pair_id);
  if exists(select from public.pair_members where pair_id=any(drafts) and confirmed_at is null)
    then return false; end if;
  select array_agg(user_id) into people from public.pair_members where pair_id=any(drafts);
  if (select count(*) from devotion_private.roster(g)
      where person=any(people) and draft=any(drafts))<>cardinality(people)
    or exists(select from public.pairs p join public.pair_members m on p.id=m.pair_id
      where p.group_id=g and p.ended_at is null and p.started_at is not null
      group by p.id having bool_or(m.user_id=any(people)) and not bool_and(m.user_id=any(people)))
  then raise exception 'Match unavailable'; end if;
  update public.pairs set ended_at=stamp where group_id=g and ended_at is null
    and started_at is not null and id in (select pair_id from public.pair_members where user_id=any(people));
  update public.pairs set started_at=stamp where id=any(drafts);
  insert into public.chats(pair_id) select unnest(drafts);
  return true;
end $$;

revoke execute on function devotion_private.assignment(uuid,uuid[],timestamptz,uuid),
  devotion_private.rematch(uuid,timestamptz),devotion_private.roster(uuid),devotion_private.on_join(),
  public.leave_group(uuid,uuid),public.set_matching(uuid,text),public.match_options(uuid),
  public.pending_match(uuid),public.propose_match(uuid,uuid[]),public.confirm_match(uuid)
  from public,anon,authenticated;
grant execute on function public.leave_group(uuid,uuid),public.set_matching(uuid,text),
  public.match_options(uuid),public.pending_match(uuid),public.propose_match(uuid,uuid[]),
  public.confirm_match(uuid) to authenticated;
