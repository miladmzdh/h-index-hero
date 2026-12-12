-- Run this whole script as postgres after setup. ROLLBACK undoes all
-- test increments. Avoid running fragments outside this transaction.
begin;
set local timezone = 'Pacific/Kiritimati';

do $test$
begin
  if not (select relrowsecurity from pg_class where oid = 'hih_stats.daily_counts'::regclass)
    or has_schema_privilege('anon', 'hih_stats', 'usage')
    or has_schema_privilege('authenticated', 'hih_stats', 'usage')
    or has_function_privilege('authenticated', 'public.record_game_count(text)', 'execute')
    or has_function_privilege('service_role', 'public.record_game_count(text)', 'execute')
    or has_table_privilege('anon', 'hih_stats.daily_counts', 'select,insert,update,delete')
    or has_table_privilege('authenticated', 'hih_stats.daily_counts', 'select,insert,update,delete')
    or has_table_privilege('hih_counter_writer', 'hih_stats.daily_counts', 'delete')
    or (select rolcanlogin or rolbypassrls from pg_roles where rolname = 'hih_counter_writer')
  then raise exception 'Unexpected permissions'; end if;
end;
$test$;

-- Exercise the daily cap and start from known totals within the rollback.
insert into hih_stats.daily_counts (day_utc,metric,total)
select (current_timestamp at time zone 'UTC')::date, k,
  case when k = 'finish' then 9999 else 1 end
from unnest(array['start','published','defend','finish','yes','maybe','no']) as m(k)
on conflict (day_utc,metric) do update set total = excluded.total;

set local role anon;
set local request.method = 'POST';
set local request.headers = '{"origin":"https://miladmzdh.github.io"}';
do $test$
declare k text;
begin
  foreach k in array array['start','published','defend','finish','yes','maybe','no','finish','start'] loop
    perform public.record_game_count(metric => k);
  end loop;
  foreach k in array array[null,'','Start','something else'] loop
    begin
      perform public.record_game_count(k);
      raise exception 'Unexpected metric accepted';
    exception when invalid_parameter_value then null;
    end;
  end loop;
  begin
    perform * from hih_stats.daily_counts;
    raise exception 'Anonymous read succeeded';
  exception when insufficient_privilege then null;
  end;
  begin
    update hih_stats.daily_counts set total = 100;
    raise exception 'Direct update succeeded';
  exception when insufficient_privilege then null;
  end;
  begin
    perform set_config('request.headers','{"origin":"https://example.org"}',true);
    perform public.record_game_count('start');
    raise exception 'Unexpected origin accepted';
  exception when insufficient_privilege then null;
  end;
  begin
    perform set_config('request.method','GET',true);
    perform public.record_game_count('start');
    raise exception 'GET accepted';
  exception when insufficient_privilege then null;
  end;
end;
$test$;

reset role;
do $test$
begin
  if (select count(*) from hih_stats.daily_counts
      where day_utc = (current_timestamp at time zone 'UTC')::date
      and total = case metric when 'start' then 3 when 'finish' then 10000 else 2 end) <> 7
  then raise exception 'Unexpected totals'; end if;
end;
$test$;
rollback;
