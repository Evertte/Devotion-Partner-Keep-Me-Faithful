-- Each group has its own active rule. Only a change resets the interval.
create function public.set_group_grace(p_group_id uuid,p_days integer) returns void
language plpgsql security definer set search_path = '' as $$
declare stamp timestamptz;
begin
  perform 1 from public.groups where id=p_group_id and admin_id=auth.uid() for update;
  if not found then raise exception 'Admin required'; end if;
  if exists(select from public.grace_rules where group_id=p_group_id and ends_at is null
      and days=p_days) then return; end if;
  stamp:=devotion_private.server_time();
  update public.grace_rules set ends_at=stamp where group_id=p_group_id and ends_at is null;
  insert into public.grace_rules(group_id,days,proposer_id,effective_at)
    values(p_group_id,p_days,auth.uid(),stamp);
end $$;

create function public.propose_grace(p_pair_id uuid,p_days integer,p_previous_id uuid default null)
returns uuid language plpgsql security definer set search_path = '' as $$
declare pending public.grace_rules; result uuid;
begin
  perform 1 from public.pairs where id=p_pair_id and group_id is null and ended_at is null
    and devotion_private.in_pair(id) for update;
  if not found then raise exception 'Direct pair required'; end if;
  select * into pending from public.grace_rules where pair_id=p_pair_id
    and effective_at is null and ends_at is null;
  if pending.proposer_id=auth.uid() and pending.days=p_days then return pending.id; end if;
  if pending.id is distinct from p_previous_id then raise exception 'Proposal changed'; end if;
  update public.grace_rules set ends_at=devotion_private.server_time() where id=pending.id;
  insert into public.grace_rules(pair_id,days,proposer_id)
    values(p_pair_id,p_days,auth.uid()) returning id into result;
  return result;
end $$;

create function public.accept_grace(p_rule_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare p uuid; stamp timestamptz;
begin
  select a.id into p from public.pairs a join public.grace_rules r on a.id=r.pair_id
    where r.id=p_rule_id and a.group_id is null and a.ended_at is null
      and r.proposer_id<>auth.uid() and devotion_private.in_pair(a.id) for update of a;
  if not found then raise exception 'Proposal changed'; end if;
  perform 1 from public.grace_rules where id=p_rule_id and ends_at is null;
  if not found then raise exception 'Proposal changed'; end if;
  if exists(select from public.grace_rules where id=p_rule_id and accepted_by=auth.uid()) then
    return;
  end if;
  stamp:=devotion_private.server_time();
  update public.grace_rules set ends_at=stamp
    where pair_id=p and effective_at is not null and ends_at is null;
  update public.grace_rules set effective_at=stamp, accepted_by=auth.uid() where id=p_rule_id;
end $$;

-- Both people must belong to this room now. For a group the shared
-- relationship starts at the later current join, independently of matching.
create function public.friend_progress(p_chat_id uuid,p_user_id uuid)
returns table(display_name text,current_days integer,missed_days date[])
language plpgsql stable security definer set search_path = '' as $$
declare
  own_start timestamptz:=devotion_private.room_since(p_chat_id,auth.uid());
  other_start timestamptz:=devotion_private.room_since(p_chat_id,p_user_id);
  g uuid;
begin
  if own_start is null or other_start is null then raise exception 'Room unavailable'; end if;
  select coalesce(c.group_id,p.group_id) into g from public.chats c
    left join public.pairs p on p.id=c.pair_id where c.id=p_chat_id;
  if g is not null then
    own_start:=devotion_private.group_since(g,auth.uid());
    other_start:=devotion_private.group_since(g,p_user_id);
  end if;
  return query select profile.display_name,coalesce(streak.current_days,0),
    array(select d.local_day from public.devotion_days d where d.user_id=p_user_id
      and d.closed_at is not null and d.session_id is null and d.opens_at>=greatest(own_start,other_start)
      order by d.local_day desc)
    from public.profiles profile left join public.streaks streak on streak.user_id=profile.user_id
    where profile.user_id=p_user_id;
end $$;
revoke execute on function public.set_group_grace(uuid,integer),public.propose_grace(uuid,integer,uuid),
  public.accept_grace(uuid),public.friend_progress(uuid,uuid) from public,anon,authenticated;
grant execute on function public.set_group_grace(uuid,integer),public.propose_grace(uuid,integer,uuid),
  public.accept_grace(uuid),public.friend_progress(uuid,uuid) to authenticated;
