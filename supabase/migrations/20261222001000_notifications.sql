-- The event reference handed to a device is the random job ID. Neither the
-- provider request nor a tap needs to carry social identifiers or dates.
create table public.nudges (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references auth.users,
  recipient_id uuid not null references auth.users check (recipient_id<>sender_id),
  chat_id uuid not null references public.chats,
  kind text not null check (kind in ('encouragement','reminder')),
  request_id uuid not null,
  created_at timestamptz not null default now(),
  unique(sender_id,request_id)
);
create index received_nudges on public.nudges(recipient_id,created_at);
create index sent_nudges on public.nudges(sender_id,created_at);
create index room_nudges on public.nudges(chat_id);
create table public.devices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users,
  token text not null unique check (token ~ '[^[:space:]]'),
  refreshed_at timestamptz not null default now(),
  disabled_at timestamptz
);
create index enabled_devices on public.devices(user_id,disabled_at);
create table public.notification_jobs (
  id uuid primary key default gen_random_uuid(),
  device_id uuid not null references public.devices,
  recipient_id uuid not null references auth.users,
  nudge_id uuid references public.nudges,
  rule_id uuid references public.grace_rules,
  subject_id uuid references auth.users,
  missed_day date,
  event_key text not null,
  created_at timestamptz not null default now(),
  due_at timestamptz not null default now(),
  state text not null default 'queued' check (state in
    ('queued','sending','submitted','accepted','failed','cancelled')),
  attempts integer not null default 0 check (attempts>=0),
  ticket text,
  lease_id uuid,
  unique(device_id,event_key),
  foreign key(subject_id,missed_day) references public.devotion_days(user_id,local_day),
  check (num_nonnulls(rule_id,subject_id,missed_day)=case when nudge_id is null then 3 else 0 end),
  check ((state='sending')=(lease_id is not null)),
  check (state not in ('submitted','accepted') or ticket is not null)
);
create index delivery_due on public.notification_jobs(state,due_at);
create index delivery_recipient on public.notification_jobs(recipient_id);
create index delivery_nudge on public.notification_jobs(nudge_id);
create index delivery_rule on public.notification_jobs(rule_id);
create index delivery_subject on public.notification_jobs(subject_id,missed_day);

alter table public.nudges enable row level security;
alter table public.devices enable row level security;
alter table public.notification_jobs enable row level security;
revoke all on public.nudges,public.devices,public.notification_jobs from public,anon,authenticated;
grant select on public.nudges to authenticated;
create function devotion_private.nudge_visible(n public.nudges) returns boolean
language sql stable security definer set search_path = '' as $$
  select auth.uid() in (n.sender_id,n.recipient_id)
    and devotion_private.room_since(n.chat_id,n.sender_id)<=n.created_at
    and devotion_private.room_since(n.chat_id,n.recipient_id)<=n.created_at
$$;
revoke execute on function devotion_private.nudge_visible(public.nudges) from public,anon,authenticated;
grant execute on function devotion_private.nudge_visible(public.nudges) to authenticated;
create policy visible_nudge on public.nudges for select to authenticated
  using (devotion_private.nudge_visible(nudges));

-- Retiring a binding scrubs its token. A future registration always gets
-- a fresh device ID, even if the same user later returns to the same token.
create function devotion_private.retire_device(device uuid,stamp timestamptz) returns void
language sql set search_path = '' as $$
  update public.devices set disabled_at=stamp,token='retired:'||id
    where id=device and disabled_at is null
$$;

create function public.register_device(p_token text,p_previous_id uuid default null) returns uuid
language plpgsql security definer set search_path = '' as $$
declare actor uuid:=auth.uid(); current_device public.devices; stamp timestamptz;
begin
  if actor is null then raise exception 'Authentication required'; end if;
  if p_token is null or p_token !~ '[^[:space:]]' or p_token like 'retired:%' then
    raise exception 'Device token required';
  end if;
  -- Serialize registrations of a previously unseen token as well as refreshes.
  perform pg_advisory_xact_lock(hashtextextended(p_token,0));
  perform 1 from public.devices where token=p_token or (id=p_previous_id and user_id=actor)
    order by id for update;
  stamp:=devotion_private.server_time();
  if exists(select from public.devices where id=p_previous_id and user_id=actor and token<>p_token) then
    perform devotion_private.retire_device(p_previous_id,stamp);
  end if;
  select * into current_device from public.devices where token=p_token;
  if current_device.user_id=actor then
    update public.devices set refreshed_at=stamp where id=current_device.id;
    return current_device.id;
  end if;
  if current_device.id is not null then
    perform devotion_private.retire_device(current_device.id,stamp);
  end if;
  insert into public.devices(user_id,token,refreshed_at)
    values(actor,p_token,stamp) returning * into current_device;
  return current_device.id;
end $$;

create function public.disable_device(p_device_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from public.devices where id=p_device_id and user_id=auth.uid() for update;
  if found then perform devotion_private.retire_device(p_device_id,devotion_private.server_time()); end if;
end $$;

create function public.send_nudge(p_chat_id uuid,p_recipient_id uuid,p_kind text,p_request_id uuid)
returns uuid language plpgsql security definer set search_path = '' as $$
declare actor uuid:=auth.uid(); stamp timestamptz; n public.nudges;
begin
  perform devotion_private.lock_room(p_chat_id);
  if p_recipient_id=actor or devotion_private.room_since(p_chat_id,p_recipient_id) is null
    then raise exception 'Room unavailable'; end if;
  -- Serialize rate accounting and idempotency before sampling the clock.
  perform 1 from public.profiles where user_id=actor for update;
  stamp:=devotion_private.server_time();
  select * into n from public.nudges where sender_id=actor and request_id=p_request_id;
  if found then
    if n.chat_id<>p_chat_id or n.recipient_id<>p_recipient_id or n.kind is distinct from p_kind
      or not devotion_private.nudge_visible(n) then raise exception 'Request conflict'; end if;
    return n.id;
  end if;
  if (select count(*) from public.nudges where sender_id=actor and created_at>stamp-interval '1 minute')>=10
    then raise exception 'Rate limited'; end if;
  insert into public.nudges(chat_id,sender_id,recipient_id,kind,request_id,created_at)
    values(p_chat_id,actor,p_recipient_id,p_kind,p_request_id,stamp) returning * into n;
  insert into public.notification_jobs(device_id,recipient_id,nudge_id,event_key,created_at,due_at)
    select id,user_id,n.id,n.id::text,stamp,stamp from public.devices
    where user_id=p_recipient_id and disabled_at is null
    on conflict(device_id,event_key) do nothing;
  return n.id;
end $$;

-- Both finish catch-up and the scheduled worker close the same immutable
-- ledger rows. For each assignment in effect immediately before close,
-- count misses using the rule and subject membership, not the group match.
create function devotion_private.queue_miss() returns trigger
language plpgsql set search_path = '' as $$
begin
  with contexts as (
    select r.id,r.days,other.user_id as recipient,
      greatest(r.effective_at,case when p.group_id is null then p.started_at else own.joined_at end) as since
    from public.pair_members me
    join public.pairs p on p.id=me.pair_id
    join public.pair_members other on other.pair_id=p.id and other.user_id<>me.user_id
    join public.grace_rules r on r.pair_id=p.id or r.group_id=p.group_id
    left join public.group_members own on own.group_id=p.group_id and own.user_id=me.user_id
      and own.joined_at<=new.opens_at and (own.left_at is null or own.left_at>=new.closes_at)
    where me.user_id=new.user_id and p.started_at<new.closes_at
      and (p.ended_at is null or p.ended_at>=new.closes_at)
      and r.effective_at<=new.opens_at and (r.ends_at is null or r.ends_at>=new.closes_at)
      and ((p.group_id is null and p.started_at<=new.opens_at)
        or (own.id is not null and exists(select from public.group_members gm
          where gm.group_id=p.group_id and gm.user_id=other.user_id and gm.joined_at<new.closes_at
            and (gm.left_at is null or gm.left_at>=new.closes_at))))
  ), eligible as (
    -- Need exactly G+1 consecutive misses. Look back at most one further
    -- date to reject duplicates. Use bigint to avoid overflow at max grace.
    select c.* from contexts c where c.days::bigint+1=(
      select count(*) from (
        select d.local_day,row_number() over(order by d.local_day desc) as position
        from public.devotion_days d where d.user_id=new.user_id and d.opens_at>=c.since
          and d.local_day<=new.local_day and d.closed_at is not null and d.session_id is null
        order by d.local_day desc limit c.days::bigint+2
      ) misses where new.local_day-misses.local_day=misses.position-1
    )
  )
  insert into public.notification_jobs(device_id,recipient_id,rule_id,subject_id,missed_day,
      event_key,created_at,due_at)
    select d.id,e.recipient,e.id,new.user_id,new.local_day,
      concat_ws('/',e.id,new.user_id,to_char(new.local_day,'YYYY-MM-DD'),e.recipient),
      new.closed_at,new.closed_at
    from eligible e join public.devices d on d.user_id=e.recipient and d.disabled_at is null
    on conflict(device_id,event_key) do nothing;
  return new;
end $$;
create trigger queue_miss after update of closed_at on public.devotion_days for each row
  when (old.closed_at is null and new.closed_at is not null and new.session_id is null)
  execute function devotion_private.queue_miss();

-- One predicate for send, receipt, acknowledgement and tap. Check the same
-- binding ID even when the owner disabled and re-enabled the same token.
create function devotion_private.current_event(j public.notification_jobs,stamp timestamptz)
returns table(kind text,chat_id uuid,user_id uuid)
language plpgsql stable set search_path = '' as $$
begin
  if j.created_at<=stamp-interval '24 hours' or not exists(
    select from public.devices d where d.id=j.device_id and d.user_id=j.recipient_id and d.disabled_at is null
  ) then return; end if;
  if j.nudge_id is not null then
    return query select 'nudge',n.chat_id,n.sender_id from public.nudges n
      where n.id=j.nudge_id and n.recipient_id=j.recipient_id
        and devotion_private.room_since(n.chat_id,n.sender_id)<=n.created_at
        and devotion_private.room_since(n.chat_id,n.recipient_id)<=n.created_at;
    return;
  end if;
  -- Preserve an uninterrupted partnership when a trio loses its third.
  -- A replacement (including a later reunion) cannot inherit an old event.
  return query
    select 'alert',room.id,j.subject_id
    from public.grace_rules r
    join public.devotion_days missed on missed.user_id=j.subject_id and missed.local_day=j.missed_day
    join public.pairs p on p.id=r.pair_id or p.group_id=r.group_id
    join public.chats room on room.pair_id=p.id
    where r.id=j.rule_id and r.ends_at is null and r.effective_at<=missed.opens_at
      and missed.closes_at>stamp-interval '24 hours'
      and missed.session_id is null and missed.closed_at is not null
      and not exists(select from public.devotion_days later where later.user_id=j.subject_id
        and later.local_day>j.missed_day and later.session_id is not null)
      and devotion_private.pair_since(p.id,j.subject_id) is not null
      and devotion_private.pair_since(p.id,j.recipient_id) is not null
      and (r.pair_id=p.id or (
        devotion_private.group_since(p.group_id,j.subject_id)<=missed.opens_at
        and devotion_private.group_since(p.group_id,j.recipient_id)<missed.closes_at
        and (select range_agg(tstzrange(a.started_at,a.ended_at,'[)'))
          from public.pairs a
          join public.pair_members me on me.pair_id=a.id and me.user_id=j.subject_id
          join public.pair_members other on other.pair_id=a.id and other.user_id=j.recipient_id
          where a.group_id=p.group_id and a.started_at is not null
            and (a.ended_at is null or a.ended_at>=missed.closes_at))
          @> tstzrange(missed.closes_at,stamp,'[]')
      ));
end $$;

create function public.resolve_notification(p_event_id uuid)
returns table(kind text,chat_id uuid,user_id uuid)
language sql security definer set search_path = '' as $$
  select e.* from public.notification_jobs j
    cross join lateral devotion_private.current_event(j,devotion_private.server_time()) e
    where j.id=p_event_id and j.recipient_id=auth.uid() and j.state in ('sending','submitted','accepted')
$$;

-- One short lease per claim. A ticket always means receipt lookup, even on
-- lease recovery. Skip locked jobs to allow concurrent delivery workers.
create function public.claim_notification()
returns table(event_id uuid,lease_id uuid,kind text,token text,ticket text)
language plpgsql security definer set search_path = '' as $$
declare j public.notification_jobs; stamp timestamptz:=devotion_private.server_time();
begin
  for j in select * from public.notification_jobs
    where state in ('queued','sending','submitted') and due_at<=stamp
    order by due_at,id for update skip locked
  loop
    select d.token into token from public.devices d
      where d.id=j.device_id and d.user_id=j.recipient_id and d.disabled_at is null for share;
    stamp:=devotion_private.server_time();
    select e.kind into kind from devotion_private.current_event(j,stamp) e;
    if token is null or kind is null then
      update public.notification_jobs set state='cancelled',lease_id=null where id=j.id;
    else
      update public.notification_jobs set state='sending',lease_id=gen_random_uuid(),
        due_at=stamp+interval '60 seconds' where id=j.id returning * into j;
      event_id:=j.id;
      lease_id:=j.lease_id;
      ticket:=j.ticket;
      return next;
      return;
    end if;
  end loop;
end $$;

create function public.notification_outcome(p_event_id uuid,p_lease_id uuid,p_result text,
  p_ticket text default null) returns boolean
language plpgsql security definer set search_path = '' as $$
declare j public.notification_jobs; stamp timestamptz;
begin
  select * into j from public.notification_jobs where id=p_event_id and state='sending'
    and lease_id=p_lease_id for update;
  if not found then return false; end if;
  perform 1 from public.devices where id=j.device_id for update;
  stamp:=devotion_private.server_time();
  if j.due_at<=stamp then return false; end if;
  if not exists(select from devotion_private.current_event(j,stamp)) then
    update public.notification_jobs set state='cancelled',lease_id=null where id=j.id;
    return false;
  end if;
  if p_result='unregistered' then
    perform devotion_private.retire_device(j.device_id,stamp);
    j.state:='failed';
  elsif p_result='submitted' and j.ticket is null and p_ticket ~ '[^[:space:]]' then
    j.ticket:=p_ticket;
    j.state:='submitted';
    j.due_at:=stamp+interval '15 minutes';
  elsif p_result='pending' and j.ticket is not null then
    j.state:='submitted';
    j.due_at:=stamp+interval '15 minutes';
  elsif p_result='accepted' and j.ticket is not null then j.state:='accepted';
  elsif p_result='failed' then j.state:='failed';
  elsif p_result='retry' or (p_result='rejected_retry' and j.ticket is not null) then
    -- Only a definite rate rejection releases a submitted ticket. Keep the
    -- retry budget across fresh submissions to bound repeated rejections.
    if p_result='rejected_retry' then j.ticket:=null; end if;
    j.attempts:=j.attempts+1;
    if j.attempts>3 then j.state:='failed';
    else
      j.state:=case when j.ticket is null then 'queued' else 'submitted' end;
      j.due_at:=stamp+case j.attempts when 1 then interval '1 minute'
        when 2 then interval '5 minutes' else interval '30 minutes' end;
    end if;
  else raise exception 'Invalid delivery outcome'; end if;
  update public.notification_jobs set state=j.state,lease_id=null,ticket=j.ticket,
    due_at=j.due_at,attempts=j.attempts where id=j.id;
  return true;
end $$;

revoke execute on function devotion_private.retire_device(uuid,timestamptz),devotion_private.queue_miss(),
  devotion_private.current_event(public.notification_jobs,timestamptz),
  public.register_device(text,uuid),public.disable_device(uuid),
  public.send_nudge(uuid,uuid,text,uuid),public.resolve_notification(uuid),
  public.claim_notification(),public.notification_outcome(uuid,uuid,text,text)
  from public,anon,authenticated;
grant execute on function public.register_device(text,uuid),public.disable_device(uuid),
  public.send_nudge(uuid,uuid,text,uuid),public.resolve_notification(uuid) to authenticated;
do $$
begin
  if exists(select from pg_roles where rolname='service_role') then
    revoke all on public.devices,public.notification_jobs from service_role;
    grant execute on function public.claim_notification(),public.notification_outcome(uuid,uuid,text,text)
      to service_role;
  end if;
end $$;
