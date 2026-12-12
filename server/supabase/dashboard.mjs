// The Supabase notebook stores each query independently. Keep it runnable
// without a search path change, write privileges or an earlier cell result.
const table = (title, sql, row_limit = 20) => ({
  type: 'database', title, sql: sql.trim(), row_limit, view: 'table'
})
const chart = (title, sql, ...columns) => ({
  ...table(title, sql, 14), view: 'chart',
  chart: {
    type: 'bar', scale: 'linear', cumulative: false, show_labels: false,
    x_column: 'day', y_series: columns.map(column => ({ column }))
  }
})
const note = text => ({ type: 'markdown', text })
const today = "(now() at time zone 'UTC')::date"
const count = metric => `coalesce(sum(d.total) filter (where d.metric = '${metric}'), 0)`

function periods(columns) {
  return `
with clock as (select ${today} as today),
periods(n, label, first_day) as (
  select 1, 'Today', today from clock
  union all select 2, 'This week', date_trunc('week', today::timestamp)::date from clock
  union all select 3, 'This month', date_trunc('month', today::timestamp)::date from clock
  union all select 4, 'Last 30 days', today - 29 from clock
  union all select 5, 'All time', '-infinity'::date
)
select p.label as period,
       ${columns}
from periods p cross join clock
left join hih_arcade.daily d on d.day_utc between p.first_day and clock.today
group by p.n, p.label
order by p.n;`
}

function daily(columns) {
  return `
with calendar as (
  select ${today} - i as day
  from generate_series(0, 13) as dates(i)
)
select c.day::text as day,
       ${columns}
from calendar c
left join hih_arcade.daily d on d.day_utc = c.day
group by c.day
order by c.day;`
}

const rankings = `
with games(id, game) as (values
  ('read', 'Paper Shuffle'), ('publish', 'Publish or Purr'),
  ('parking', 'Peer Parking'), ('moving', 'Van Jam'),
  ('lab', 'Crumb Storm'), ('data', 'Paper Blizzard'),
  ('inbox', 'Reply All'), ('dragon', 'Ink Dragon')
)
select g.game,
       coalesce(sum(d.total) filter (where d.metric = 'play_' || g.id
         and d.day_utc >= ${today} - 29), 0) as opens_30d,
       coalesce(sum(d.total) filter (where d.metric = 'win_' || g.id
         and d.day_utc >= ${today} - 29), 0) as completed_30d,
       coalesce(sum(d.total) filter (where d.metric = 'play_' || g.id), 0) as opens_all,
       coalesce(sum(d.total) filter (where d.metric = 'win_' || g.id), 0) as completed_all
from games g
left join hih_arcade.daily d on d.metric in ('play_' || g.id, 'win_' || g.id)
group by g.game
order by opens_30d desc, opens_all desc, game;`

const chapters = `
with chapters(n, title) as (values
  (1, 'Arrival'), (2, 'Paper one'), (3, 'Conference'), (4, 'Paper three'),
  (5, 'Defence'), (6, 'Job offers'), (7, 'My own team'), (8, 'My future')
)
select c.n as chapter, c.title,
       coalesce(sum(d.total) filter (where d.day_utc >= ${today} - 6), 0) as completed_7d,
       coalesce(sum(d.total) filter (where d.day_utc >= ${today} - 29), 0) as completed_30d,
       coalesce(sum(d.total), 0) as completed_all
from chapters c
left join hih_arcade.daily d on d.metric = 'chapter_' || c.n
group by c.n, c.title
order by c.n;`

const snapshots = `
with first_reading as (
  select total, checked_at from hih_arcade.downloads order by day_utc limit 1
), latest as (
  select total, checked_at from hih_arcade.downloads order by day_utc desc limit 1
)
select l.total as github_total,
       to_char(l.checked_at at time zone 'UTC', 'YYYY-MM-DD HH24:MI') as checked_utc,
       case when l.checked_at is null then 'Awaiting first reading'
            when l.checked_at < now() - interval '24 hours' then 'Over 24 hours old'
            else 'Checked within 24 hours' end as freshness,
       f.total as earliest_saved_total,
       to_char(f.checked_at at time zone 'UTC', 'YYYY-MM-DD HH24:MI') as earliest_saved_utc
from (values (1)) as seed(n)
left join first_reading f on true
left join latest l on true;`

const increases = `
with readings as (
  select day_utc, checked_at, total,
         lag(checked_at) over (order by day_utc) as previous_check,
         lag(total) over (order by day_utc) as previous_total
  from hih_arcade.downloads
)
select to_char(previous_check at time zone 'UTC', 'YYYY-MM-DD HH24:MI') as from_utc,
       to_char(checked_at at time zone 'UTC', 'YYYY-MM-DD HH24:MI') as to_utc,
       case when total >= previous_total then total - previous_total end as added,
       total as github_total,
       case when previous_total is null then 'Baseline'
            when total < previous_total then 'Counter decreased'
            when day_utc - (previous_check at time zone 'UTC')::date > 1 then 'Spans a gap'
            else 'Between checks' end as coverage
from readings
order by day_utc desc
limit 14;`

export function dashboard() {
  const downloads = [
    note('## Offline edition\nGitHub counts downloads of the ZIP from Releases, including repeats. Older direct links and file copies are outside this count. Downloads reveal nothing about offline play. The latest successful reading for each UTC day replaces earlier readings that day. Checks run hourly at 57 minutes past the hour. Changes span the full interval shown.'),
    table('GitHub release downloads', snapshots),
    table('Change between the last 14 saved readings', increases, 14)
  ]
  return {
    name: 'H-Index Hero · Play and downloads',
    description: 'Adult opt-in sessions, career milestones, arcade rounds and separate offline distribution totals.',
    content: { cells: [
      note('## Online play\nRun the queries to refresh. Days use UTC and weeks start on Monday. Today is partial.\n\nA session starts when a solo adult opts in. A single adult can start multiple sessions. These totals exclude private play and the earlier playtest. They cannot measure all website visits, unique people or dropout rates. Missed events stay uncounted. These are estimates. Story and arcade rounds both count, including guided finishes.'),
      table('Sessions and career milestones', periods(`${count('visit')} as sessions,
       ${count('start')} as new_careers,
       ${count('continue')} as resumes,
       ${count('published')} as first_papers,
       ${count('defend')} as doctorates,
       ${count('finish')} as endings`)),
      chart('Adult sessions and new careers · 14 days', daily(`${count('visit')} as sessions,
       ${count('start')} as new_careers`), 'sessions', 'new_careers'),
      table('Games ranked by boards opened in the last 30 days', rankings),
      table('Story chapters completed', chapters),
      ...downloads
    ] }
  }
}
