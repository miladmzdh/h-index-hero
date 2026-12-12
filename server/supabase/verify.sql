-- Check the existing H-Index Hero archive as its owner.
-- Inspect effective privileges without calling either retired function.
begin read only;

do $archive$
declare
  client name;
begin
  foreach client in array array['anon', 'authenticated']::name[] loop
    if has_function_privilege(client, 'public.record_game_count(text)', 'EXECUTE')
       or has_function_privilege(client, 'hih_stats.increment(text)', 'EXECUTE')
       or has_schema_privilege(client, 'hih_stats', 'USAGE, CREATE')
       or has_table_privilege(client, 'hih_stats.daily_counts', 'SELECT, INSERT, UPDATE, DELETE, TRUNCATE')
       or has_any_column_privilege(client, 'hih_stats.daily_counts', 'SELECT, INSERT, UPDATE')
       or pg_has_role(client, 'hih_counter_writer', 'MEMBER')
    then
      raise exception 'Unexpected archive privileges for %', client;
    end if;
  end loop;

  if not (select relrowsecurity from pg_class where oid = 'hih_stats.daily_counts'::regclass)
     or (select rolcanlogin or rolbypassrls from pg_roles where rolname = 'hih_counter_writer')
  then
    raise exception 'Archive role or row security changed';
  end if;

  -- Confirm the report columns remain readable by the administrator.
  perform day_utc, metric, total from hih_stats.daily_counts limit 1;
end;
$archive$;

select 'archive checks passed' as status;
commit;
