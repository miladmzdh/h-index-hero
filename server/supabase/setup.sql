-- Run once as postgres in a dedicated H-Index Hero project. Keep hih_stats
-- out of the Data API's exposed schemas. Existing objects fail closed.
begin;

create schema hih_stats;
revoke all on schema hih_stats from public, anon, authenticated, service_role;
create table hih_stats.daily_counts (
  day_utc date not null,
  metric text not null check (metric in ('start','published','defend','finish','yes','maybe','no')),
  total integer not null check (total between 1 and 10000),
  primary key (day_utc, metric)
);
alter table hih_stats.daily_counts enable row level security;
revoke all on hih_stats.daily_counts from public, anon, authenticated, service_role;

-- The private helper runs as a role with no login and no RLS bypass. It
-- can only read and increment today's counts. The table owner runs reports.
create role hih_counter_writer nologin noinherit;
grant hih_counter_writer to postgres;
grant usage, create on schema hih_stats to hih_counter_writer;
grant select, insert, update (total) on hih_stats.daily_counts to hih_counter_writer;
create policy writer_today on hih_stats.daily_counts
  for all to hih_counter_writer
  using (day_utc = (current_timestamp at time zone 'UTC')::date)
  with check (day_utc = (current_timestamp at time zone 'UTC')::date);

create function hih_stats.increment(p_metric text)
returns void language plpgsql volatile security definer
set search_path = ''
as $function$
begin
  -- PostgREST supplies these settings. Origin filters accidental calls from
  -- other sites. Non-browser callers can forge it.
  if current_setting('request.method', true) is distinct from 'POST'
     or (nullif(current_setting('request.headers', true), '')::json ->> 'origin')
        is distinct from 'https://miladmzdh.github.io' then
    raise exception 'Unsupported request' using errcode = '42501';
  end if;
  if p_metric is null or p_metric not in ('start','published','defend','finish','yes','maybe','no') then
    raise exception 'Unknown milestone' using errcode = '22023';
  end if;
  insert into hih_stats.daily_counts as c (day_utc, metric, total)
  values ((current_timestamp at time zone 'UTC')::date, p_metric, 1)
  on conflict (day_utc, metric) do update set total = c.total + 1
  where c.total < 10000;
end;
$function$;
revoke all on function hih_stats.increment(text) from public, anon, authenticated, service_role;
grant execute on function hih_stats.increment(text) to anon;
alter function hih_stats.increment(text) owner to hih_counter_writer;
revoke create on schema hih_stats from hih_counter_writer;

-- Bind the helper at definition time so anon needs no schema USAGE.
-- The public wrapper has no elevated privileges and returns no counts.
create function public.record_game_count(metric text)
returns void language sql volatile security invoker
set search_path = ''
begin atomic
  select hih_stats.increment(metric);
end;
revoke all on function public.record_game_count(text) from public, anon, authenticated, service_role;
grant usage on schema public to anon;
grant execute on function public.record_game_count(text) to anon;

notify pgrst, 'reload schema';
commit;
