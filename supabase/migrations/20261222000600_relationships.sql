-- Group and direct membership. The caller can never write these rows directly.
alter table public.devotion_settings add column solo_prompt_at timestamptz;

create table public.groups (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid not null references auth.users,
  request_id uuid not null,
  name text not null check (name ~ '[^[:space:]]'),
  mode text not null check (mode in ('manual','auto')),
  church_id uuid check (church_id is null),
  created_at timestamptz not null default now(),
  unique(admin_id, request_id)
);
create table public.group_members (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups,
  user_id uuid not null references auth.users,
  joined_at timestamptz not null default now(),
  left_at timestamptz check (left_at >= joined_at)
);
create unique index current_members on public.group_members(group_id,user_id) where left_at is null;
create index groups_by_member on public.group_members(user_id,left_at);
create index membership_history on public.group_members(group_id,joined_at);

create table public.pairs (
  id uuid primary key default gen_random_uuid(),
  group_id uuid references public.groups,
  created_at timestamptz not null default now(),
  started_at timestamptz check (started_at >= created_at),
  ended_at timestamptz check (ended_at >= coalesce(started_at,created_at))
);
create index group_pairs on public.pairs(group_id,ended_at);
create table public.pair_members (
  pair_id uuid not null references public.pairs,
  user_id uuid not null references auth.users,
  confirmed_at timestamptz,
  is_third boolean not null default false,
  primary key(pair_id,user_id)
);
create unique index one_third on public.pair_members(pair_id) where is_third;
create index pairs_by_member on public.pair_members(user_id,pair_id);

create table public.invites (
  id uuid primary key default gen_random_uuid(),
  issuer_id uuid not null references auth.users,
  group_id uuid references public.groups,
  token_digest text not null unique,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null check (expires_at=created_at+interval '168 hours'),
  used_by uuid references auth.users check (group_id is null and used_by<>issuer_id or used_by is null),
  revoked_at timestamptz
);
create index issuer_invites on public.invites(issuer_id,expires_at);
create index group_invites on public.invites(group_id);
create index direct_invitee on public.invites(used_by);

-- Bounded per-account throttle for invitation checks, including failed attempts.
create table devotion_private.invite_attempts (
  user_id uuid primary key references auth.users,
  window_start timestamptz not null,
  attempts int not null
);
alter table devotion_private.invite_attempts enable row level security;
revoke all on devotion_private.invite_attempts from public,anon,authenticated;

create table public.grace_rules (
  id uuid primary key default gen_random_uuid(),
  group_id uuid references public.groups,
  pair_id uuid references public.pairs,
  days int not null check (days >= 0),
  proposer_id uuid not null references auth.users,
  accepted_by uuid references auth.users check (accepted_by<>proposer_id),
  effective_at timestamptz,
  ends_at timestamptz check (ends_at >= effective_at),
  check (num_nonnulls(group_id,pair_id)=1),
  check (case when group_id is not null then effective_at is not null and accepted_by is null
              else (accepted_by is null)=(effective_at is null) end)
);
create index group_grace on public.grace_rules(group_id,effective_at);
create index direct_grace on public.grace_rules(pair_id,effective_at);
create unique index active_group_grace on public.grace_rules(group_id) where ends_at is null;
create unique index direct_grace_versions on public.grace_rules(pair_id,(effective_at is null)) where ends_at is null;
create index grace_proposer on public.grace_rules(proposer_id);
create index grace_accepted on public.grace_rules(accepted_by);

create table public.chats (
  id uuid primary key default gen_random_uuid(),
  group_id uuid unique references public.groups,
  pair_id uuid unique references public.pairs,
  check (num_nonnulls(group_id,pair_id)=1)
);

alter table public.groups enable row level security;
alter table public.group_members enable row level security;
alter table public.pairs enable row level security;
alter table public.pair_members enable row level security;
alter table public.invites enable row level security;
alter table public.grace_rules enable row level security;
alter table public.chats enable row level security;
revoke all on public.groups,public.group_members,public.pairs,public.pair_members,
  public.invites,public.grace_rules,public.chats from public,anon,authenticated;
grant select on public.groups,public.group_members,public.pairs,public.pair_members,
  public.grace_rules,public.chats to authenticated;

-- Policy helpers run with owner rights to avoid recursive RLS. The private
-- schema remains inaccessible. Only the auth-bound wrappers get EXECUTE.
create function devotion_private.group_since(g uuid, actor uuid) returns timestamptz
language sql stable set search_path = '' as $$
  select joined_at from public.group_members where group_id=g and user_id=actor and left_at is null
$$;
create function devotion_private.pair_since(p uuid, actor uuid) returns timestamptz
language sql stable set search_path = '' as $$
  select a.started_at from public.pairs a join public.pair_members m on m.pair_id=a.id
    where a.id=p and m.user_id=actor and a.ended_at is null
    and (a.group_id is null or devotion_private.group_since(a.group_id,actor)<=a.started_at)
$$;
create function devotion_private.room_since(room uuid, actor uuid) returns timestamptz
language sql stable set search_path = '' as $$
  select case when group_id is not null then devotion_private.group_since(group_id,actor)
    else devotion_private.pair_since(pair_id,actor) end from public.chats where id=room
$$;
create function devotion_private.in_group(g uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select devotion_private.group_since(g,auth.uid()) is not null
$$;
create function devotion_private.in_pair(p uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select devotion_private.pair_since(p,auth.uid()) is not null
$$;
create function devotion_private.lock_room(room uuid) returns void
language plpgsql set search_path = '' as $$
declare g uuid; p uuid;
begin
  if devotion_private.room_since(room,auth.uid()) is null then raise exception 'Room unavailable'; end if;
  select coalesce(c.group_id,a.group_id),c.pair_id into g,p
    from public.chats c left join public.pairs a on c.pair_id=a.id where c.id=room;
  if g is not null then
    perform 1 from public.groups where id=g for share;
  else
    perform 1 from public.pairs where id=p for share;
  end if;
  if devotion_private.room_since(room,auth.uid()) is null then raise exception 'Room unavailable'; end if;
end $$;
revoke execute on all functions in schema devotion_private from public,anon,authenticated;
grant execute on function devotion_private.in_group(uuid),devotion_private.in_pair(uuid) to authenticated;
create policy member on public.groups for select to authenticated using (devotion_private.in_group(id));
create policy roster on public.group_members for select to authenticated using
  (left_at is null and devotion_private.in_group(group_id));
create policy participant on public.pairs for select to authenticated using (devotion_private.in_pair(id));
create policy participants on public.pair_members for select to authenticated using (devotion_private.in_pair(pair_id));
create policy context on public.grace_rules for select to authenticated using
  (devotion_private.in_group(group_id) or devotion_private.in_pair(pair_id));
create policy room on public.chats for select to authenticated using
  (devotion_private.in_group(group_id) or devotion_private.in_pair(pair_id));

create function public.create_group(p_request_id uuid,p_name text,p_mode text,p_days int) returns uuid
language plpgsql security definer set search_path = '' as $$
declare actor uuid:=auth.uid(); g uuid; stamp timestamptz;
begin
  perform 1 from public.profiles where user_id=actor for update;
  if not found then raise exception 'Profile required'; end if;
  select id into g from public.groups where admin_id=actor and request_id=p_request_id;
  if found then return g; end if;
  stamp:=devotion_private.server_time();
  insert into public.groups(admin_id,request_id,name,mode,created_at)
    values(actor,p_request_id,btrim(p_name),p_mode,stamp) returning id into g;
  insert into public.group_members(group_id,user_id,joined_at) values(g,actor,stamp);
  insert into public.grace_rules(group_id,days,proposer_id,effective_at) values(g,p_days,actor,stamp);
  insert into public.chats(group_id) values(g);
  return g;
end $$;

create function public.issue_invite(p_group_id uuid default null)
returns table(token text,expires_at timestamptz)
language plpgsql security definer set search_path = '' as $$
declare actor uuid:=auth.uid(); stamp timestamptz;
begin
  if not exists(select from public.profiles where user_id=actor) then raise exception 'Profile required'; end if;
  if p_group_id is not null then
    perform 1 from public.groups where id=p_group_id for share;
    if not devotion_private.in_group(p_group_id) then raise exception 'Group unavailable'; end if;
  end if;
  stamp:=devotion_private.server_time();
  token:=replace(gen_random_uuid()::text,'-','');
  expires_at:=stamp+interval '168 hours';
  insert into public.invites(issuer_id,group_id,token_digest,created_at,expires_at)
    values(actor,p_group_id,encode(sha256(convert_to(token,'UTF8')),'hex'),stamp,expires_at);
  return next;
end $$;

create function public.check_invite(p_token text,p_accept boolean)
returns table(status text,kind text,context_id uuid)
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid:=auth.uid();
  link public.invites;
  stamp timestamptz:=devotion_private.server_time();
  attempts int;
begin
  if not exists(select from public.profiles where user_id=actor) then raise exception 'Profile required'; end if;
  insert into devotion_private.invite_attempts as i values(actor,stamp,1)
    on conflict(user_id) do update set
      attempts=case when i.window_start<=stamp-interval '1 minute' then 1 else least(i.attempts+1,31) end,
      window_start=case when i.window_start<=stamp-interval '1 minute' then stamp else i.window_start end
    returning i.attempts into attempts;
  if attempts>30 then status:='limited'; return next; return; end if;

  select * into link from public.invites
    where token_digest=encode(sha256(convert_to(lower(btrim(p_token)),'UTF8')),'hex');
  status:='invalid';
  if not found then return next; return; end if;
  -- Lock in the same order as exit. For direct invites, lock both profiles in
  -- UUID order to serialize even two different links in opposite directions.
  if link.group_id is not null then
    perform 1 from public.groups where id=link.group_id for update;
  else
    perform 1 from public.profiles where user_id in (actor,link.issuer_id) order by user_id for update;
  end if;
  select * into link from public.invites where id=link.id for update;
  stamp:=devotion_private.server_time();
  kind:=case when link.group_id is null then 'direct' else 'group' end;
  if link.revoked_at is not null or (link.group_id is not null and
      devotion_private.group_since(link.group_id,link.issuer_id) is null) then status:='revoked';
  elsif link.used_by is not null and link.used_by<>actor then status:='used';
  elsif link.group_id is null and link.issuer_id=actor then status:='self';
  else
    if link.group_id is null then
      select id into context_id from public.pairs where group_id is null
        and devotion_private.in_pair(id) and devotion_private.pair_since(id,link.issuer_id) is not null;
    elsif devotion_private.in_group(link.group_id) then context_id:=link.group_id;
    end if;
    if context_id is not null then status:='existing';
    elsif link.used_by is not null then status:='used';
    elsif link.expires_at<=stamp then status:='expired';
    elsif p_accept is not true then status:='ready';
    elsif link.group_id is not null then
      insert into public.group_members(group_id,user_id,joined_at) values(link.group_id,actor,stamp);
      context_id:=link.group_id;
      status:='joined';
    else
      insert into public.pairs(created_at,started_at) values(stamp,stamp) returning id into context_id;
      insert into public.pair_members(pair_id,user_id,confirmed_at)
        values(context_id,link.issuer_id,link.created_at),(context_id,actor,stamp);
      insert into public.chats(pair_id) values(context_id);
      update public.invites set used_by=actor where id=link.id;
      status:='joined';
    end if;
  end if;
  return next;
end $$;

create function public.solo_prompt(p_shown boolean) returns boolean
language plpgsql security definer set search_path = '' as $$
declare actor uuid:=auth.uid(); stamp timestamptz:=devotion_private.server_time();
begin
  perform 1 from public.devotion_settings where user_id=actor and solo_prompt_at is null for update;
  if not found or not exists(select from public.profiles where user_id=actor and intent='solo'
      and intent_at<=stamp-interval '168 hours')
    or exists(select from public.group_members where user_id=actor and left_at is null)
    or exists(select from public.pair_members where user_id=actor and devotion_private.in_pair(pair_id))
  then return false; end if;
  if p_shown then
    update public.devotion_settings set solo_prompt_at=stamp,updated_at=stamp where user_id=actor;
  end if;
  return true;
end $$;
revoke execute on function public.create_group(uuid,text,text,int),public.issue_invite(uuid),
  public.check_invite(text,boolean),public.solo_prompt(boolean) from public,anon,authenticated;
grant execute on function public.create_group(uuid,text,text,int),public.issue_invite(uuid),
  public.check_invite(text,boolean),public.solo_prompt(boolean) to authenticated;
