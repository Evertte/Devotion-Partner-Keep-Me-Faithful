-- False confirms an existing entry after a lost response. Never replace it.
create function public.save_reflection(p_session_id uuid, p_body text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  caller uuid := auth.uid();
begin
  perform 1 from public.sessions
    where id=p_session_id and user_id=caller and finished_at is not null for share;
  if not found then raise exception 'Completed session required'; end if;
  if p_body is null or p_body !~ '[^[:space:]]' then
    raise exception 'Reflection required';
  end if;
  insert into public.reflections(session_id, author_id, body)
    values(p_session_id, caller, p_body)
    on conflict(session_id) do nothing;
  return found;
end $$;
revoke execute on function public.save_reflection(uuid,text) from public, anon, authenticated;
grant execute on function public.save_reflection(uuid,text) to authenticated;
