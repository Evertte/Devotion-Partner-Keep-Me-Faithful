-- Internal helpers are never part of the Data API.
create schema devotion_private;
revoke all on schema devotion_private from public, anon, authenticated;
alter default privileges in schema devotion_private revoke execute on functions from anon, authenticated;

alter table public.devotion_settings
  add column suppress_silent boolean not null default false;

create function public.suppress_silent_suggestion() returns public.devotion_settings
language plpgsql security definer set search_path = '' as $$
declare
  saved public.devotion_settings;
begin
  update public.devotion_settings set suppress_silent=true, updated_at=now()
    where user_id=auth.uid() returning * into saved;
  if not found then raise exception 'Signed-in settings required'; end if;
  return saved;
end $$;
revoke execute on function public.suppress_silent_suggestion() from public, anon, authenticated;
grant execute on function public.suppress_silent_suggestion() to authenticated;

create table public.sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id),
  request_id uuid not null,
  -- A positive int32 minute goal in M1 can exceed int32 seconds or ticks.
  tick_seq bigint not null default 0 check (tick_seq >= 0),
  started_at timestamptz not null default now(),
  target_s bigint not null check (target_s > 0),
  active_s bigint not null default 0 check (active_s between 0 and target_s),
  last_tick timestamptz,
  state text not null default 'paused' check (state in ('paused','running','finished')),
  translation text not null check (translation in ('KJV','WEB')),
  passage text not null check (passage ~ '[^[:space:]]'),
  plan_day_id uuid references public.plan_days,
  finished_at timestamptz,
  unique(user_id, request_id),
  check ((state='running') = (last_tick is not null)),
  check ((state='finished') = (finished_at is not null)),
  check ((state='finished') = (active_s=target_s)),
  check (finished_at >= started_at and last_tick >= started_at)
);
create unique index one_open_session on public.sessions(user_id) where finished_at is null;
create index sessions_by_finish on public.sessions(user_id, finished_at);
create index sessions_plan_day on public.sessions(plan_day_id);

create table public.devotion_days (
  user_id uuid not null references auth.users(id),
  local_day date not null,
  zone text not null,
  opens_at timestamptz not null,
  closes_at timestamptz not null,
  session_id uuid unique references public.sessions,
  closed_at timestamptz,
  primary key (user_id, local_day),
  check (closes_at > opens_at and closed_at >= closes_at)
);
create index days_due on public.devotion_days(closes_at) where closed_at is null;

create table public.streaks (
  user_id uuid primary key references auth.users(id),
  current_days integer not null default 0 check (current_days >= 0),
  last_complete date,
  consecutive_misses integer not null default 0 check (consecutive_misses >= 0),
  through_day date
);

create table public.reflections (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null unique references public.sessions,
  author_id uuid not null references auth.users(id),
  body text not null check (body ~ '[^[:space:]]'),
  created_at timestamptz not null default now()
);
create index journal_by_author on public.reflections(author_id, created_at);

alter table public.sessions enable row level security;
alter table public.devotion_days enable row level security;
alter table public.streaks enable row level security;
alter table public.reflections enable row level security;
revoke all on public.sessions, public.devotion_days, public.streaks, public.reflections
  from public, anon, authenticated;
grant select on public.sessions, public.devotion_days, public.streaks, public.reflections
  to authenticated;
create policy read_self on public.sessions for select to authenticated using (user_id=(select auth.uid()));
create policy read_self on public.devotion_days for select to authenticated using (user_id=(select auth.uid()));
create policy read_self on public.streaks for select to authenticated using (user_id=(select auth.uid()));
create policy read_self on public.reflections for select to authenticated using (author_id=(select auth.uid()));

-- In zones where the clocks repeat midnight, AT TIME ZONE prefers the
-- second occurrence. Check the earlier offset too, so the first midnight
-- belongs to the new day. For skipped midnight keep the post-jump instant.
create function devotion_private.midnight(d date, z text) returns timestamptz
language sql stable set search_path = '' as $$
  with candidates as (
    select d::timestamp at time zone z as standard,
      (((d-1) + time '12:00') at time zone z) + interval '12 hours' as earlier
  )
  select case when (earlier at time zone z)=d::timestamp then least(earlier,standard)
    else standard end from candidates
$$;

-- Foreign keys alone would allow a different person's session or a premature credit.
create function devotion_private.check_day() returns trigger
language plpgsql set search_path = '' as $$
begin
  if old.closed_at is not null or
     (old.session_id is not null and old.session_id is distinct from new.session_id) then
    raise exception 'Day already settled';
  end if;
  -- The same immutable zone and successive local midnights for every row, so
  -- distinct dates cannot overlap even through clock changes.
  if not exists (select from public.devotion_settings
      where user_id=new.user_id and zone=new.zone)
     or new.opens_at <> devotion_private.midnight(new.local_day, new.zone)
     or new.closes_at <> devotion_private.midnight(new.local_day+1, new.zone) then
    raise exception 'Invalid calendar window';
  end if;
  if new.session_id is not null and not exists (
    select from public.sessions where id=new.session_id and user_id=new.user_id
      and finished_at >= new.opens_at and finished_at < new.closes_at
  ) then raise exception 'Invalid day credit'; end if;
  return new;
end $$;
create trigger check_day before insert or update on public.devotion_days
  for each row execute function devotion_private.check_day();

create function devotion_private.check_reflection() returns trigger
language plpgsql set search_path = '' as $$
begin
  if not exists (select from public.sessions where id=new.session_id
      and user_id=new.author_id and finished_at is not null) then
    raise exception 'Completed session required';
  end if;
  return new;
end $$;
create trigger check_reflection before insert or update on public.reflections
  for each row execute function devotion_private.check_reflection();

revoke execute on all functions in schema devotion_private from public, anon, authenticated;
