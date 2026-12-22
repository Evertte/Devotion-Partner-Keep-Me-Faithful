-- Data API permissions and row policies both restrict access to the signed-in user.
create table public.profiles (
  user_id uuid primary key default auth.uid() references auth.users(id),
  display_name text not null check (display_name ~ '[^[:space:]]'),
  intent text check (intent in ('partner','group','solo')),
  intent_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
revoke all on public.profiles from public, anon, authenticated;
grant select, insert(display_name, intent), update(display_name, intent)
  on public.profiles to authenticated;
create policy read_self on public.profiles for select to authenticated using (user_id = (select auth.uid()));
create policy create_self on public.profiles for insert to authenticated with check (user_id = (select auth.uid()));
create policy edit_self on public.profiles for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create function public.stamp_intent() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.intent is distinct from old.intent then
    new.intent_at := now();
  end if;
  return new;
end $$;
revoke execute on function public.stamp_intent() from public, anon, authenticated;
create trigger stamp_intent before insert or update of intent on public.profiles
for each row execute function public.stamp_intent();
