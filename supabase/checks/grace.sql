-- Synthetic intervals for Monday through Sunday. Friday resets the run.
begin;
set local timezone='UTC';
do $$
declare
  ledger jsonb;
  members jsonb;
  rules jsonb := '[
    {"context_id":"pair","kind":"pair","days":0,"proposer_id":"a","accepted_by":"b","effective_at":"2027-01-01T00:00Z"},
    {"context_id":"pending","kind":"pair","days":0,"proposer_id":"a"},
    {"context_id":"A","kind":"group","days":1,"proposer_id":"b","admin_id":"b","effective_at":"2027-01-01T00:00Z"},
    {"context_id":"B","kind":"group","days":2,"proposer_id":"b","admin_id":"b","effective_at":"2027-01-01T00:00Z"},
    {"context_id":"change","kind":"group","days":2,"proposer_id":"b","admin_id":"b","effective_at":"2027-01-01T00:00Z","ends_at":"2027-01-05T12:00Z"},
    {"context_id":"change","kind":"group","days":1,"proposer_id":"b","admin_id":"b","effective_at":"2027-01-05T12:00Z"},
    {"context_id":"unauthorized","kind":"group","days":0,"proposer_id":"c","admin_id":"b","effective_at":"2027-01-01T00:00Z"}
  ]';
  assignments jsonb := '[
    {"context_id":"pair","participants":["a","b"],"started_at":"2027-01-01T00:00Z"},
    {"context_id":"pending","participants":["a","b"],"started_at":"2027-01-01T00:00Z"},
    {"context_id":"A","participants":["a","b"],"started_at":"2027-01-01T00:00Z","ended_at":"2027-01-05T12:00Z"},
    {"context_id":"A","participants":["a","c","d"],"started_at":"2027-01-05T12:00Z"},
    {"context_id":"B","participants":["a","b"],"started_at":"2027-01-01T00:00Z"},
    {"context_id":"change","participants":["a","b"],"started_at":"2027-01-01T00:00Z"},
    {"context_id":"unauthorized","participants":["a","b"],"started_at":"2027-01-01T00:00Z"}
  ]';
  results text[];
begin
  select jsonb_agg(jsonb_build_object('local_day',d::date,'opens_at',d,'closes_at',d+interval '1 day',
    'closed_at',case when d::date<'2027-01-10' then d+interval '1 day' end,
    'session_id',case when d::date='2027-01-08' then 'done' end)) into ledger
  from generate_series('2027-01-04'::timestamptz,'2027-01-10',interval '1 day') d;
  select jsonb_agg(jsonb_build_object('context_id',ctx,'user_id',u,'joined_at','2027-01-01T00:00Z')) into members
    from unnest(array['pair','pending','A','B','change','unauthorized']) ctx
    cross join unnest(array['a','b','c','d']) u;
  select array_agg(context_id||extract(day from missed_day)||recipient order by context_id collate "C", missed_day, recipient)
    into results from devotion_private.grace_eligibility('a',ledger,members,rules,assignments);
  assert results is not distinct from array['A5c','A5d','B6b','change7b','pair4b','pair9b'];
  assert not exists(select from devotion_private.grace_eligibility('solo',ledger,members,rules,assignments));
end $$;
rollback;
