-- M2 fixture calculation only. Inputs are closed/open dates for one subject,
-- membership and rule histories, and assigned pairs/trios per context. They
-- represent disjoint intervals as in DATA_MODEL.md, with explicit UTC offsets.
-- No relationship storage, network access, delivery or client grants.
create function devotion_private.grace_eligibility(
  subject text, ledger jsonb, memberships jsonb, rules jsonb, assignments jsonb
) returns table(context_id text, missed_day date, recipient text)
language sql stable set search_path = '' as $$
  with dates as (
    select * from jsonb_to_recordset(ledger) as d(
      local_day date, opens_at timestamptz, closes_at timestamptz,
      closed_at timestamptz, session_id text
    ) where closed_at >= closes_at
  ), members as (
    select * from jsonb_to_recordset(memberships) as m(
      context_id text, user_id text, joined_at timestamptz, left_at timestamptz
    )
  ), effective as (
    select * from jsonb_to_recordset(rules) as r(
      context_id text, kind text, days integer, proposer_id text, accepted_by text,
      admin_id text, effective_at timestamptz, ends_at timestamptz
    ) where effective_at is not null and days >= 0 and (
      (kind='group' and proposer_id=admin_id)
      or (kind='pair' and accepted_by<>proposer_id and subject in (accepted_by,proposer_id))
    )
  ), eligible as (
    select d.*, r.*, m.joined_at
    from dates d
    join members m on m.user_id=subject and m.joined_at <= d.opens_at
      and (m.left_at is null or m.left_at >= d.closes_at)
    join effective r on r.context_id=m.context_id and r.effective_at <= d.opens_at
      and (r.ends_at is null or r.ends_at >= d.closes_at)
  ), runs as (
    -- Consecutive local dates have a constant date minus row number. Filter
    -- completed days first so that a completion (or gap) starts a new run.
    select *, local_day - (row_number() over (
      partition by context_id, joined_at, effective_at order by local_day
    ))::integer as run_key
    from eligible where session_id is null
  ), ranked as (
    select *, row_number() over (
      partition by context_id, joined_at, effective_at, run_key order by local_day
    ) as miss_number from runs
  ), partners as (
    select * from jsonb_to_recordset(assignments) as a(
      context_id text, participants text[], started_at timestamptz, ended_at timestamptz
    )
  )
  -- Resolve assignment immediately before close, after counting the group's
  -- run. Changing partners cannot reset grace or send a delayed repeat.
  select distinct r.context_id, r.local_day, other.user_id
  from ranked r
  join partners p on p.context_id=r.context_id and subject=any(p.participants)
    and p.started_at < r.closes_at and (p.ended_at is null or p.ended_at >= r.closes_at)
  join members other on other.context_id=p.context_id and other.user_id<>subject
    and other.user_id=any(p.participants) and other.joined_at < r.closes_at
    and (other.left_at is null or other.left_at >= r.closes_at)
  where r.miss_number=r.days::bigint+1 and (
    (r.kind='group' and cardinality(p.participants) in (2,3))
    or (r.kind='pair' and cardinality(p.participants)=2
      and other.user_id in (r.accepted_by, r.proposer_id))
  )
$$;
revoke execute on function devotion_private.grace_eligibility(text,jsonb,jsonb,jsonb,jsonb)
  from public, anon, authenticated;
