-- Each writer locks the owner's fixed settings row before sampling the clock.
-- A private clock boundary allows deterministic transaction tests without any
-- client-controlled dates.
create function devotion_private.server_time() returns timestamptz
language sql volatile set search_path = '' as $$ select clock_timestamp() $$;

create function devotion_private.open_day(owner_id uuid, owner_zone text, d date)
returns void language sql set search_path = '' as $$
  insert into public.devotion_days(user_id, local_day, zone, opens_at, closes_at)
    values(owner_id, d, owner_zone, devotion_private.midnight(d, owner_zone),
      devotion_private.midnight(d+1, owner_zone))
    on conflict(user_id,local_day) do nothing
$$;

-- For a partial setup day there is no miss. A finish can insert that day
-- early. The next full date always exists, even if the worker was offline.
create function devotion_private.begin_calendar() returns trigger
language plpgsql set search_path = '' as $$
begin
  insert into public.streaks(user_id) values(new.user_id);
  perform devotion_private.open_day(new.user_id, new.zone, (new.created_at at time zone new.zone)::date+1);
  return new;
end $$;
create trigger begin_calendar after insert on public.devotion_settings
  for each row execute function devotion_private.begin_calendar();

do $$
declare
  activation timestamptz := devotion_private.server_time();
  settings public.devotion_settings;
begin
  for settings in select * from public.devotion_settings for update loop
    insert into public.streaks(user_id) values(settings.user_id);
    perform devotion_private.open_day(settings.user_id, settings.zone,
      (greatest(settings.created_at,activation) at time zone settings.zone)::date+1);
  end loop;
end $$;

-- Omit uncredited open days. Count only the tail after the latest opposite
-- outcome so that a repeat finish cannot extend the count.
create function devotion_private.rebuild_streak(owner_id uuid) returns void
language sql set search_path = '' as $$
  with accounted as (
    select local_day, session_id is not null as complete from public.devotion_days
    where user_id=owner_id and (closed_at is not null or session_id is not null)
  ), latest as (
    select max(local_day) filter (where complete) as last_done,
      max(local_day) filter (where not complete) as last_miss,
      max(local_day) as through_day
    from accounted
  )
  insert into public.streaks(user_id, current_days, last_complete, consecutive_misses, through_day)
    select owner_id,
      (select count(*) from accounted where complete and local_day > coalesce(last_miss,'-infinity')),
      last_done,
      (select count(*) from accounted where not complete and local_day > coalesce(last_done,'-infinity')),
      through_day
    from latest
    on conflict(user_id) do update set current_days=excluded.current_days,
      last_complete=excluded.last_complete, consecutive_misses=excluded.consecutive_misses,
      through_day=excluded.through_day
$$;

-- Called only under the same settings lock by the worker and finish.
create function devotion_private.settle_days(owner_id uuid, as_of timestamptz)
returns void language plpgsql set search_path = '' as $$
declare
  due public.devotion_days;
begin
  loop
    select * into due from public.devotion_days
      where user_id=owner_id and closed_at is null and closes_at <= as_of
      order by local_day limit 1;
    exit when not found;
    update public.devotion_days set closed_at=as_of
      where user_id=owner_id and local_day=due.local_day;
    perform devotion_private.open_day(owner_id, due.zone, due.local_day+1);
  end loop;
end $$;

create function devotion_private.close_due_days() returns void
language plpgsql set search_path = '' as $$
declare
  owner_id uuid;
  scan_time timestamptz := devotion_private.server_time();
begin
  -- Skip busy accounts. A concurrent finish catches up, or the next run
  -- processes the still-open date.
  for owner_id in
    select s.user_id from public.devotion_settings s
    where exists (select from public.devotion_days d where d.user_id=s.user_id
      and d.closed_at is null and d.closes_at <= scan_time)
    order by s.user_id for update of s skip locked
  loop
    perform devotion_private.settle_days(owner_id, devotion_private.server_time());
    perform devotion_private.rebuild_streak(owner_id);
  end loop;
end $$;
revoke execute on all functions in schema devotion_private from public, anon, authenticated;

-- Supabase provides pg_cron. Plain local Postgres exercises the same worker
-- directly when the extension is absent.
do $$
begin
  if exists(select from pg_available_extensions where name='pg_cron') then
    create extension if not exists pg_cron;
    perform cron.schedule('devotion-close-days', '* * * * *',
      'select devotion_private.close_due_days()');
  else
    raise notice 'pg_cron unavailable. Call devotion_private.close_due_days() manually in local tests.';
  end if;
end $$;
