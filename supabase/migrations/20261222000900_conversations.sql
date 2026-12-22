-- Preserve the M2 journal and immutable per-session uniqueness. A shared
-- reflection is linked to exactly one matching card by the post transaction.
alter table public.reflections add column chat_id uuid references public.chats;
create index reflection_audience on public.reflections(chat_id);
alter table public.reflections add unique(id,chat_id,author_id);
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  chat_id uuid not null references public.chats,
  author_id uuid not null references auth.users,
  request_id uuid not null,
  body text check (body ~ '[^[:space:]]'),
  reflection_id uuid unique,
  reply_to uuid,
  created_at timestamptz not null default now(),
  unique(author_id,request_id),
  unique(id,chat_id),
  foreign key(reply_to,chat_id) references public.messages(id,chat_id),
  foreign key(reflection_id,chat_id,author_id) references public.reflections(id,chat_id,author_id),
  check (num_nonnulls(body,reflection_id)=1),
  check (reply_to is null or (body is not null and reply_to<>id))
);
create index room_history on public.messages(chat_id,created_at,id);
create index replies on public.messages(reply_to);
create table public.reactions (
  message_id uuid not null references public.messages,
  user_id uuid not null default auth.uid() references auth.users,
  emoji text not null check (emoji in ('🙏','❤️','🔥')),
  created_at timestamptz not null default now(),
  primary key(message_id,user_id,emoji)
);
create index reaction_author on public.reactions(user_id);
alter table public.messages enable row level security;
alter table public.reactions enable row level security;
revoke all on public.messages,public.reactions from public,anon,authenticated;
grant select on public.messages,public.reactions to authenticated;
grant insert(message_id,user_id,emoji),delete on public.reactions to authenticated;

-- Check the whole reply chain, not just the latest link. A post-join reply
-- to a pre-join message cannot be used to retrieve any earlier conversation.
create function devotion_private.visible_message(message uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  with recursive chain as (
    select id,reply_to,created_at,devotion_private.room_since(chat_id,auth.uid()) as since
      from public.messages where id=message
    union all
    select m.id,m.reply_to,m.created_at,c.since from chain c join public.messages m on m.id=c.reply_to
      where c.created_at>=c.since
  )
  select exists(select from chain where reply_to is null and created_at>=since)
$$;
create function devotion_private.visible_card(card uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(select from public.messages where reflection_id=card and devotion_private.visible_message(id))
$$;

-- Direct reaction writes also serialize against exits and room changes.
create function devotion_private.guard_reaction() returns trigger
language plpgsql security definer set search_path = '' as $$
declare room uuid; target uuid;
begin
  target:=case when tg_op='DELETE' then old.message_id else new.message_id end;
  select chat_id into room from public.messages where id=target;
  perform devotion_private.lock_room(room);
  if not devotion_private.visible_message(target) then raise exception 'Room unavailable'; end if;
  if tg_op='DELETE' then return old; end if;
  new.created_at:=devotion_private.server_time();
  return new;
end $$;
create trigger guard_reaction before insert or delete on public.reactions
  for each row execute function devotion_private.guard_reaction();
revoke execute on function devotion_private.visible_message(uuid),devotion_private.visible_card(uuid),
  devotion_private.guard_reaction() from public,anon,authenticated;
grant execute on function devotion_private.visible_message(uuid),devotion_private.visible_card(uuid) to authenticated;
drop policy read_self on public.reflections;
create policy read_reflection on public.reflections for select to authenticated using
  ((chat_id is null and author_id=(select auth.uid())) or
    (chat_id is not null and devotion_private.visible_card(id)));
create policy visible on public.messages for select to authenticated
  using (devotion_private.visible_message(id));
create policy visible on public.reactions for select to authenticated
  using (devotion_private.visible_message(message_id));
create policy add_self on public.reactions for insert to authenticated
  with check (user_id=(select auth.uid()) and devotion_private.visible_message(message_id));
create policy remove_self on public.reactions for delete to authenticated
  using (user_id=(select auth.uid()) and devotion_private.visible_message(message_id));

create function public.send_message(p_chat_id uuid,p_request_id uuid,p_body text,p_reply_to uuid default null)
returns uuid language plpgsql security definer set search_path = '' as $$
declare actor uuid:=auth.uid(); result uuid;
begin
  perform devotion_private.lock_room(p_chat_id);
  if p_reply_to is not null and not exists(select from public.messages
      where id=p_reply_to and chat_id=p_chat_id and devotion_private.visible_message(id))
  then raise exception 'Reply unavailable'; end if;
  if p_body is null or p_body !~ '[^[:space:]]' then raise exception 'Message required'; end if;
  insert into public.messages(chat_id,author_id,request_id,body,reply_to,created_at)
    values(p_chat_id,actor,p_request_id,p_body,p_reply_to,devotion_private.server_time())
    on conflict(author_id,request_id) do nothing returning id into result;
  if not found then
    select id into result from public.messages where author_id=actor and request_id=p_request_id
      and chat_id=p_chat_id and body=p_body and reply_to is not distinct from p_reply_to
      and devotion_private.visible_message(id);
    if not found then raise exception 'Request conflict'; end if;
  end if;
  return result;
end $$;

-- A previously submitted private entry remains readable regardless of new
-- memberships. A first private save requires that the author is still solo.
create or replace function public.save_reflection(p_session_id uuid,p_body text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare actor uuid:=auth.uid(); previous public.reflections;
begin
  perform 1 from public.sessions where id=p_session_id and user_id=actor and finished_at is not null for update;
  if not found then raise exception 'Completed session required'; end if;
  if p_body is null or p_body !~ '[^[:space:]]' then raise exception 'Reflection required'; end if;
  select * into previous from public.reflections where session_id=p_session_id;
  if found then
    if previous.chat_id is not null then raise exception 'Reflection already saved'; end if;
    return false;
  end if;
  if exists(select from public.group_members where user_id=actor and left_at is null)
    or exists(select from public.pair_members where user_id=actor and devotion_private.in_pair(pair_id))
  then raise exception 'Audience changed'; end if;
  insert into public.reflections(session_id,author_id,body,created_at)
    values(p_session_id,actor,p_body,devotion_private.server_time());
  return true;
end $$;

create function public.post_reflection(p_chat_id uuid,p_request_id uuid,p_session_id uuid,
  p_body text,p_audience uuid[]) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid:=auth.uid(); previous public.reflections;
  stamp timestamptz; expected uuid[]; result uuid; card uuid;
begin
  perform devotion_private.lock_room(p_chat_id);
  perform 1 from public.sessions where id=p_session_id and user_id=actor and finished_at is not null for update;
  if not found then raise exception 'Completed session required'; end if;
  if p_body is null or p_body !~ '[^[:space:]]' then raise exception 'Reflection required'; end if;
  select * into previous from public.reflections where session_id=p_session_id;
  if found then
    select id into result from public.messages where reflection_id=previous.id and chat_id=p_chat_id
      and request_id=p_request_id and previous.body=p_body and devotion_private.visible_message(id);
    if not found then raise exception 'Reflection already saved'; end if;
    return result;
  end if;
  -- Group rooms survive a roster change. Compare the membership intervals
  -- reviewed by the author, so a leave/rejoin cannot silently alter consent.
  select case when c.group_id is null then array[c.pair_id] else
    array(select id from public.group_members where group_id=c.group_id and left_at is null order by id)
    end into expected from public.chats c where c.id=p_chat_id;
  if expected is distinct from array(select unnest(p_audience) order by 1)
    then raise exception 'Audience changed'; end if;
  stamp:=devotion_private.server_time();
  insert into public.reflections(session_id,author_id,body,chat_id,created_at)
    values(p_session_id,actor,p_body,p_chat_id,stamp) returning id into card;
  insert into public.messages(chat_id,author_id,request_id,reflection_id,created_at)
    values(p_chat_id,actor,p_request_id,card,stamp)
    on conflict(author_id,request_id) do nothing returning id into result;
  if not found then raise exception 'Request conflict'; end if;
  return result;
end $$;

-- The author may reconcile a lost acknowledgement after losing access,
-- without recovering any room identifier, message or shared text.
create function public.reflection_status(p_session_id uuid) returns table(status text,chat_id uuid)
language sql stable security definer set search_path = '' as $$
  select case when r.chat_id is null then 'private' else 'posted' end,
    case when devotion_private.visible_card(r.id) then r.chat_id end
    from public.reflections r where r.author_id=auth.uid() and r.session_id=p_session_id
$$;

create function public.chat_history(p_chat_id uuid,p_before_time timestamptz default null,
  p_before_id uuid default null) returns table(
    id uuid,author_id uuid,display_name text,request_id uuid,created_at timestamptz,
    body text,passage text,reply_to uuid,reply_name text)
language plpgsql stable security definer set search_path = '' as $$
declare since timestamptz:=devotion_private.room_since(p_chat_id,auth.uid());
begin
  if since is null then raise exception 'Room unavailable'; end if;
  if num_nonnulls(p_before_time,p_before_id)=1 then raise exception 'Invalid cursor'; end if;
  return query
    select m.id,m.author_id,a.display_name,m.request_id,m.created_at,
      coalesce(m.body,r.body),s.passage,m.reply_to,b.display_name
    from public.messages m
    join public.profiles a on a.user_id=m.author_id
    left join public.reflections r on r.id=m.reflection_id
    left join public.sessions s on s.id=r.session_id
    left join public.messages parent on parent.id=m.reply_to
    left join public.profiles b on b.user_id=parent.author_id
    where m.chat_id=p_chat_id and m.created_at>=since
      and (m.reply_to is null or devotion_private.visible_message(m.reply_to))
      and (p_before_id is null or (m.created_at,m.id)<(p_before_time,p_before_id))
    order by m.created_at desc,m.id desc limit 30;
end $$;

revoke execute on function public.send_message(uuid,uuid,text,uuid),public.save_reflection(uuid,text),
  public.post_reflection(uuid,uuid,uuid,text,uuid[]),public.reflection_status(uuid),
  public.chat_history(uuid,timestamptz,uuid) from public,anon,authenticated;
grant execute on function public.send_message(uuid,uuid,text,uuid),public.save_reflection(uuid,text),
  public.post_reflection(uuid,uuid,uuid,text,uuid[]),public.reflection_status(uuid),
  public.chat_history(uuid,timestamptz,uuid) to authenticated;

-- Plain Postgres checks have no Realtime publication. Clients request only
-- INSERT events and re-read the authorized history and reaction set. Keep
-- reaction deletes off the stream to avoid leaking their composite key.
do $$
begin
  if exists(select from pg_publication where pubname='supabase_realtime') then
    alter publication supabase_realtime add table public.messages;
  end if;
end $$;
