create table public.devotion_settings (
  user_id uuid primary key references auth.users(id),
  local_time time not null check (extract(second from local_time)=0 and local_time < time '24:00'),
  zone text not null,
  minutes integer check (minutes > 0),
  plan_id uuid references public.plans,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (num_nonnulls(minutes,plan_id)=1)
);
create index settings_plan on public.devotion_settings(plan_id);
alter table public.devotion_settings enable row level security;
revoke all on public.devotion_settings from public, anon, authenticated;
grant select on public.devotion_settings to authenticated;
create policy read_self on public.devotion_settings for select to authenticated
using (user_id=(select auth.uid()));

create function public.save_devotion_settings(
  p_local_time time, p_zone text, p_minutes integer default null, p_plan_id uuid default null
) returns public.devotion_settings
language plpgsql security definer set search_path = '' as $$
declare
  caller uuid := auth.uid();
  saved public.devotion_settings;
begin
  if caller is null then raise exception 'Authentication required'; end if;
  if not exists(select from pg_catalog.pg_timezone_names where name = p_zone) then
    raise exception 'Invalid time zone';
  end if;
  if p_plan_id is not null then
    perform 1 from public.plans where id=p_plan_id and published and church_id is null for share;
    if not found then raise exception 'Plan unavailable'; end if;
  end if;
  insert into public.devotion_settings(user_id,local_time,zone,minutes,plan_id)
    values(caller,p_local_time,p_zone,p_minutes,p_plan_id)
    on conflict(user_id) do update set local_time=excluded.local_time,
      minutes=excluded.minutes, plan_id=excluded.plan_id, updated_at=now()
    returning * into saved;
  return saved;
end $$;
revoke execute on function public.save_devotion_settings(time,text,integer,uuid) from public,anon,authenticated;
grant execute on function public.save_devotion_settings(time,text,integer,uuid) to authenticated;
