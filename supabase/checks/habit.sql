-- Disposable local database only, with auth.users and auth.uid() as in tests/m1.
-- Replace the private clock for this transaction only. No clock parameter is
-- accepted by an authenticated command.
begin;
set local timezone='UTC';
create or replace function devotion_private.server_time() returns timestamptz
language sql volatile set search_path = '' as $$ select current_setting('test.stamp')::timestamptz $$;

insert into auth.users values ('00000000-0000-4000-8000-000000000001'),('00000000-0000-4000-8000-000000000002');
insert into public.devotion_settings(user_id,local_time,zone,minutes,created_at) values
 ('00000000-0000-4000-8000-000000000001','07:00','UTC',5,'2026-12-21 22:00Z'),
 ('00000000-0000-4000-8000-000000000002','09:00','America/New_York',10,'2027-03-13 16:00Z');

set local role anon;
do $$
begin
  assert not has_function_privilege('public.start_devotion(uuid,text,text)','EXECUTE');
  assert not has_function_privilege('public.advance_devotion(uuid,text,bigint,integer,timestamptz)','EXECUTE');
  assert not has_function_privilege('public.save_reflection(uuid,text)','EXECUTE');
  assert not has_function_privilege('public.suppress_silent_suggestion()','EXECUTE');
  assert not exists(select from pg_class where relnamespace='public'::regnamespace
    and relkind='r' and has_table_privilege(oid,'SELECT,INSERT,UPDATE,DELETE'));
end $$;

set local role authenticated;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000001';
set local test.stamp='2026-12-21 22:00Z';
do $$
declare
  a public.sessions;
  previous public.sessions;
  start_id uuid := gen_random_uuid();
  stamp timestamptz := current_setting('test.stamp');
begin
  assert not has_schema_privilege('devotion_private','USAGE');
  assert not exists (select from pg_class where relnamespace='public'::regnamespace
    and relname in ('sessions','streaks','devotion_days','reflections','devotion_settings')
    and (not relrowsecurity or has_table_privilege(oid,'INSERT,UPDATE,DELETE')));
  assert (select current_days=0 and through_day is null from public.streaks);
  assert (select local_day='2026-12-22' and closed_at is null from public.devotion_days);
  perform public.suppress_silent_suggestion();
  perform public.save_devotion_settings('08:00','Asia/Tokyo',5);
  assert (select suppress_silent and zone='UTC' from public.devotion_settings);

  a := public.start_devotion(start_id,'WEB','1 Samuel 1');
  assert a.state='paused' and a.target_s=300 and a.last_tick is null;
  assert a=public.start_devotion(gen_random_uuid(),'KJV','Genesis 1');
  perform public.save_devotion_settings('08:00','UTC',null,'6b658521-5696-4222-8acf-1093bbe22000');
  assert a=public.start_devotion(start_id,'KJV','Genesis 1');
  begin
    perform public.save_reflection(a.id,'too early');
    raise exception 'Premature save accepted';
  exception when raise_exception then
    if sqlerrm <> 'Completed session required' then raise; end if;
  end;
  a := public.advance_devotion(a.id,'resume',1,0);
  for i in 1..8 loop
    stamp := stamp+interval '15 seconds';
    perform set_config('test.stamp',stamp::text,true);
    previous := a;
    a := public.advance_devotion(a.id,case when i=8 then 'pause' else 'tick' end,a.tick_seq+1,99,a.last_tick);
    assert a.active_s=i*15;
    assert a=public.advance_devotion(previous.id,'tick',previous.tick_seq+1,99,previous.last_tick);
  end loop;
  assert a.active_s=120 and a.state='paused';
  stamp := stamp+interval '10 minutes';
  perform set_config('test.stamp',stamp::text,true);
  a := public.advance_devotion(a.id,'resume',a.tick_seq+1,0);
  assert a.active_s=120;
  assert a=public.advance_devotion(a.id,'tick',a.tick_seq+2,10,a.last_tick);
  assert a=public.advance_devotion(a.id,'tick',a.tick_seq+1,10,a.last_tick-interval '1 second');
  for i in 1..12 loop
    stamp := stamp+interval '15 seconds';
    perform set_config('test.stamp',stamp::text,true);
    previous := a;
    a := public.advance_devotion(a.id,case when i=12 then 'finish' else 'tick' end,a.tick_seq+1,15,a.last_tick);
  end loop;
  assert a.state='finished' and a.active_s=300 and a.finished_at='2026-12-21 22:15Z';
  assert a=public.advance_devotion(previous.id,'finish',previous.tick_seq+1,15,previous.last_tick);
  assert (select current_days=1 and consecutive_misses=0 from public.streaks);
  assert (select session_id=a.id from public.devotion_days where local_day='2026-12-21');
  assert public.save_reflection(a.id,E'first\nsecond');
  assert not public.save_reflection(a.id,'replacement');
  assert (select body=E'first\nsecond' from public.reflections);
  perform set_config('test.first_session',a.id::text,true);

  previous := a;
  a := public.start_devotion(gen_random_uuid(),'KJV','Genesis 1');
  assert previous=public.start_devotion(start_id,'KJV','Genesis 1');
  assert a.target_s=600 and a.passage='Psalm 5:3' and a.plan_day_id is not null;
  a := public.advance_devotion(a.id,'resume',1,0);
  perform set_config('test.stamp',(stamp+interval '31 seconds')::text,true);
  a := public.advance_devotion(a.id,'finish',2,31,a.last_tick);
  assert a.active_s=0 and a.state='paused';
end $$;

set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000002';
do $$
declare
  victim uuid := current_setting('test.first_session');
begin
  assert not exists(select from public.reflections);
  assert not exists(select from public.sessions);
  assert (select count(*)=1 and bool_and(user_id=auth.uid()) from public.devotion_days);
  assert (select count(*)=1 and bool_and(user_id=auth.uid()) from public.streaks);
  assert (select not suppress_silent from public.devotion_settings);
  begin
    perform public.save_reflection(victim,'denied');
    raise exception 'Cross-user journal write accepted';
  exception when raise_exception then
    if sqlerrm <> 'Completed session required' then raise; end if;
  end;
  begin
    perform public.advance_devotion(victim,'resume',1,0);
    raise exception 'Cross-user timer accepted';
  exception when raise_exception then
    if sqlerrm <> 'Session unavailable' then raise; end if;
  end;
end $$;

reset role;
set local test.stamp='2026-12-22 23:50Z';
select devotion_private.close_due_days();
select devotion_private.close_due_days();
set local role authenticated;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000001';
do $$
declare
  a public.sessions;
  stamp timestamptz := current_setting('test.stamp');
begin
  assert (select current_days=1 and through_day='2026-12-21' from public.streaks);
  select * into strict a from public.sessions where finished_at is null;
  a := public.advance_devotion(a.id,'resume',a.tick_seq+1,0);
  for i in 1..40 loop
    stamp := stamp+interval '15 seconds';
    perform set_config('test.stamp',stamp::text,true);
    a := public.advance_devotion(a.id,'tick',a.tick_seq+1,15,a.last_tick);
  end loop;
  assert a.finished_at='2026-12-23 00:00Z' and a.passage='Psalm 5:3';
  assert (select current_days=1 and through_day='2026-12-23' from public.streaks);
  assert (select count(*)=1 from public.devotion_days where session_id is null and closed_at is not null);
  perform public.save_devotion_settings('07:30','UTC',1);
  a := public.start_devotion(gen_random_uuid(),'WEB','Psalm 1');
  a := public.advance_devotion(a.id,'resume',1,0);
  for i in 1..2 loop
    stamp := stamp+interval '30 seconds';
    perform set_config('test.stamp',stamp::text,true);
    a := public.advance_devotion(a.id,'finish',a.tick_seq+1,30,a.last_tick);
    if i=1 then
      assert a.state='paused' and a.active_s=30;
      a := public.advance_devotion(a.id,'resume',a.tick_seq+1,0);
    end if;
  end loop;
  assert a.state='finished';
  assert (select current_days=1 and consecutive_misses=0 from public.streaks);
  assert (select session_id<>a.id from public.devotion_days where local_day='2026-12-23');
  perform public.save_devotion_settings('07:30','UTC',2147483647);
  a := public.start_devotion(gen_random_uuid(),'KJV','Song of Solomon 8');
  assert a.target_s=128849018820;
end $$;

reset role;
set local test.stamp='2027-11-08 12:00Z';
select devotion_private.close_due_days();
select devotion_private.close_due_days();
do $$
declare
  b uuid := '00000000-0000-4000-8000-000000000002';
begin
  assert devotion_private.midnight('2025-11-02','America/Havana')='2025-11-02 04:00Z';
  assert devotion_private.midnight('2025-03-09','America/Havana')='2025-03-09 05:00Z';
  assert (select closes_at-opens_at=interval '23 hours' from public.devotion_days where user_id=b and local_day='2027-03-14');
  assert (select closes_at-opens_at=interval '25 hours' from public.devotion_days where user_id=b and local_day='2027-11-07');
  assert (select count(*)=1 from public.devotion_days where user_id=b and closed_at is null);
  delete from public.streaks where user_id=b;
  perform devotion_private.rebuild_streak(b);
  assert (select current_days=0 and through_day='2027-11-07'
    and consecutive_misses='2027-11-08'::date-'2027-03-14'::date from public.streaks where user_id=b);
end $$;
rollback;
