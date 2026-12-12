-- Run in SQL Editor as the table owner. Includes one row per active UTC
-- date and an all-time row, including zero totals before the first event.
select
  coalesce(day_utc::text, 'All time') as period,
  coalesce(sum(total) filter (where metric = 'start'), 0) as shared_runs,
  coalesce(sum(total) filter (where metric = 'published'), 0) as first_papers,
  coalesce(sum(total) filter (where metric = 'defend'), 0) as defences,
  coalesce(sum(total) filter (where metric = 'finish'), 0) as endings,
  coalesce(sum(total) filter (where metric = 'yes'), 0) as replay_yes,
  coalesce(sum(total) filter (where metric = 'maybe'), 0) as replay_maybe,
  coalesce(sum(total) filter (where metric = 'no'), 0) as replay_no
from hih_stats.daily_counts
group by grouping sets ((), (day_utc))
order by day_utc desc nulls first;
