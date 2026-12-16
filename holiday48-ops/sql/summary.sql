-- Supabase SQL Editor. One row per Taipei day and version, plus an overall row.
-- Starts include replay and reset. Counts refer to events, never unique people.
with counts as (
  select day, version,
    coalesce(sum(events) filter(where code in ('start','replay','reset')),0) as starts,
    coalesce(sum(events) filter(where code='replay'),0) as replays,
    coalesce(sum(events) filter(where code='reset'),0) as resets,
    coalesce(sum(events) filter(where code like 'first.%'),0) as first_choices,
    coalesce(sum(events) filter(where code like 'finish.%'),0) as completions,
    coalesce(sum(events) filter(where code like 'vote.%'),0) as votes,
    coalesce(sum(events) filter(where code='vote.fun'),0) as fun,
    coalesce(sum(events) filter(where code='vote.ok'),0) as ok,
    coalesce(sum(events) filter(where code='vote.lost'),0) as lost
  from h48_private.friends_daily
  group by grouping sets ((day,version),())
)
select coalesce(day::text,'全部') as "日期", coalesce(version,'全部') as "版本",
  starts as "開局含重玩與重開", replays as "重玩", resets as "重新開始",
  first_choices as "已選首卡", completions as "完成", votes as "主動票數",
  fun as "好玩", ok as "還可以", lost as "困惑",
  round(100*fun/nullif(votes,0),1) as "好玩票佔比％"
from counts order by day desc nulls first,version;
