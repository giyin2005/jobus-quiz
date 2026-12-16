-- Replace the empty array with the 18 UUIDs from ONE successful --preview batch.
-- The empty default deliberately cannot pass. Never enter a password or key.
with sample as (
  select distinct unnest(array[]::uuid[]) as event_id
), results as (
  select count(*) as requested, count(e.event_id) as stored,
    count(*) filter(where e.is_test and e.version='0.2.2') as qa,
    count(*) filter(where e.is_test=false) as leaked,
    count(*) filter(where code='start') as starts,
    count(*) filter(where code='first.bed') as beds,
    count(*) filter(where code='finish.chill') as finish_chill,
    count(*) filter(where code='finish.bed') as finish_bed,
    count(*) filter(where code='reset') as resets,
    count(*) filter(where code='replay') as replays,
    count(*) filter(where code='vote.fun') as votes
  from sample left join h48_private.events e using(event_id)
)
select *, (requested=18 and stored=18 and qa=18 and leaked=0 and starts=2
  and beds=4 and finish_chill=2 and finish_bed=2 and resets=2 and replays=2 and votes=4)
  as passed
from results;
