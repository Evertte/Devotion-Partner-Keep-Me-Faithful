create table public.plans (
  id uuid primary key default gen_random_uuid(),
  title text not null check (btrim(title)<>''),
  starts_on date not null,
  published boolean not null default false,
  church_id uuid check (church_id is null)
);
create index plans_catalog on public.plans(published,title);
create table public.plan_days (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.plans,
  ordinal integer not null check (ordinal > 0),
  passage text not null check (btrim(passage) <> ''),
  prompt text not null check (btrim(prompt) <> ''),
  prayer_points text[] not null check (cardinality(prayer_points)>0),
  minutes integer not null check (minutes = 10),
  unique (plan_id, ordinal)
);
alter table public.plans enable row level security;
alter table public.plan_days enable row level security;
revoke all on public.plans, public.plan_days from public,anon,authenticated;
grant select on public.plans,public.plan_days to authenticated;
create policy published on public.plans for select to authenticated using (published and church_id is null);
create policy published_days on public.plan_days for select to authenticated
  using (exists(select 1 from public.plans where id = plan_days.plan_id and published));
