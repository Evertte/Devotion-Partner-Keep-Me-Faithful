-- Validate manual chapter references against app/assets/bible/manifest.json,
-- using the same singular Psalm label as the reader.
create function devotion_private.has_chapter(passage text) returns boolean
language sql immutable set search_path = '' as $$
  select exists (
    select from (values
      ('Genesis',50), ('Exodus',40), ('Leviticus',27), ('Numbers',36),
      ('Deuteronomy',34), ('Joshua',24), ('Judges',21), ('Ruth',4),
      ('1 Samuel',31), ('2 Samuel',24), ('1 Kings',22), ('2 Kings',25),
      ('1 Chronicles',29), ('2 Chronicles',36), ('Ezra',10), ('Nehemiah',13),
      ('Esther',10), ('Job',42), ('Psalm',150), ('Proverbs',31),
      ('Ecclesiastes',12), ('Song of Solomon',8), ('Isaiah',66), ('Jeremiah',52),
      ('Lamentations',5), ('Ezekiel',48), ('Daniel',12), ('Hosea',14),
      ('Joel',3), ('Amos',9), ('Obadiah',1), ('Jonah',4),
      ('Micah',7), ('Nahum',3), ('Habakkuk',3), ('Zephaniah',3),
      ('Haggai',2), ('Zechariah',14), ('Malachi',4), ('Matthew',28),
      ('Mark',16), ('Luke',24), ('John',21), ('Acts',28),
      ('Romans',16), ('1 Corinthians',16), ('2 Corinthians',13), ('Galatians',6),
      ('Ephesians',6), ('Philippians',4), ('Colossians',4), ('1 Thessalonians',5),
      ('2 Thessalonians',3), ('1 Timothy',6), ('2 Timothy',4), ('Titus',3),
      ('Philemon',1), ('Hebrews',13), ('James',5), ('1 Peter',5),
      ('2 Peter',3), ('1 John',5), ('2 John',1), ('3 John',1),
      ('Jude',1), ('Revelation',22)
    ) as books(title, chapters)
    where passage ~ ('^' || title || ' [1-9][0-9]{0,2}$')
      and substring(passage from ' ([1-9][0-9]{0,2})$')::integer <= chapters
  )
$$;
revoke execute on function devotion_private.has_chapter(text) from public, anon, authenticated;

create function public.start_devotion(p_request_id uuid, p_translation text, p_passage text)
returns public.sessions language plpgsql security definer set search_path = '' as $$
declare
  caller uuid := auth.uid();
  settings public.devotion_settings;
  attempt public.sessions;
  reading public.plan_days;
  stamp timestamptz;
  day_offset integer;
  length_days integer;
begin
  select * into settings from public.devotion_settings where user_id=caller for update;
  if not found then raise exception 'Signed-in settings required'; end if;

  select * into attempt from public.sessions where user_id=caller and request_id=p_request_id;
  if found then return attempt; end if;
  select * into attempt from public.sessions where user_id=caller and finished_at is null;
  if found then return attempt; end if;

  stamp := devotion_private.server_time();
  if settings.plan_id is not null then
    select (stamp at time zone settings.zone)::date - starts_on into day_offset
      from public.plans where id=settings.plan_id and published and church_id is null for share;
    if not found then raise exception 'Plan unavailable'; end if;
    select count(*) into length_days from public.plan_days where plan_id=settings.plan_id;
    if length_days < 2 then raise exception 'Plan unavailable'; end if;
    select * into reading from public.plan_days where plan_id=settings.plan_id
      and ordinal=1+((day_offset % length_days)+length_days) % length_days for share;
    if not found then raise exception 'Plan unavailable'; end if;
  elsif not devotion_private.has_chapter(p_passage) then
    raise exception 'Invalid chapter';
  end if;
  -- Start paused. The phone must render this exact reading before resuming.
  insert into public.sessions(user_id, request_id, started_at, target_s, translation, passage, plan_day_id)
    values(caller, p_request_id, stamp, coalesce(reading.minutes, settings.minutes)::bigint*60,
      p_translation, coalesce(reading.passage, p_passage), reading.id)
    returning * into attempt;
  return attempt;
end $$;
revoke execute on function public.start_devotion(uuid,text,text) from public, anon, authenticated;
grant execute on function public.start_devotion(uuid,text,text) to authenticated;

create function public.advance_devotion(p_session_id uuid, p_action text, p_tick_seq bigint,
  p_elapsed_s integer, p_last_tick timestamptz default null)
returns public.sessions language plpgsql security definer set search_path = '' as $$
declare
  caller uuid := auth.uid();
  owner_zone text;
  attempt public.sessions;
  stamp timestamptz;
  elapsed interval;
  finish_day date;
begin
  select zone into owner_zone from public.devotion_settings where user_id=caller for update;
  if not found then raise exception 'Signed-in settings required'; end if;
  select * into attempt from public.sessions where id=p_session_id and user_id=caller for update;
  if not found then raise exception 'Session unavailable'; end if;

  if attempt.finished_at is not null or p_tick_seq is distinct from (attempt.tick_seq+1)
     or p_last_tick is distinct from attempt.last_tick then
    return attempt;
  end if;
  if p_action is null or p_action not in ('resume','tick','pause','finish')
     or p_elapsed_s is null or p_elapsed_s < 0 then
    raise exception 'Invalid session update';
  end if;

  stamp := devotion_private.server_time();
  elapsed := stamp-attempt.last_tick;
  if p_action='resume' then
    -- Every return, including a restart from an old running state, requires a new baseline.
    attempt.state := 'running';
  elsif attempt.state <> 'running' then
    return attempt;
  elsif elapsed > interval '30 seconds' or elapsed < interval '0 seconds' then
    attempt.state := 'paused';
  else
    attempt.active_s := attempt.active_s + least(p_elapsed_s,
      floor(extract(epoch from elapsed))::integer, attempt.target_s-attempt.active_s);
    if attempt.active_s=attempt.target_s then
      perform devotion_private.settle_days(caller, stamp);
      attempt.state := 'finished';
      attempt.finished_at := stamp;
    elsif p_action in ('pause','finish') then
      attempt.state := 'paused';
    end if;
  end if;

  update public.sessions set tick_seq=p_tick_seq, state=attempt.state, active_s=attempt.active_s,
    last_tick=case when attempt.state='running' then stamp end,
    finished_at=attempt.finished_at where id=attempt.id returning * into attempt;

  if attempt.state='finished' then
    finish_day := (stamp at time zone owner_zone)::date;
    perform devotion_private.open_day(caller, owner_zone, finish_day);
    update public.devotion_days set session_id=attempt.id
      where user_id=caller and local_day=finish_day and session_id is null and closed_at is null;
    perform devotion_private.rebuild_streak(caller);
  end if;
  return attempt;
end $$;
revoke execute on function public.advance_devotion(uuid,text,bigint,integer,timestamptz)
  from public, anon, authenticated;
grant execute on function public.advance_devotion(uuid,text,bigint,integer,timestamptz) to authenticated;
