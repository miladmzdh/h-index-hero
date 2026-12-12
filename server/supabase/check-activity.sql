-- Owner test. Roll back every synthetic event, including when a check fails.
begin;
do $checks$
declare client name;
begin
  foreach client in array array['anon','authenticated']::name[] loop
    if has_schema_privilege(client,'hih_github','usage')
       or has_function_privilege(client,'hih_github.refresh_downloads()','execute')
       or has_table_privilege(client,'hih_arcade.daily','select,insert,update,delete,truncate')
       or has_table_privilege(client,'hih_arcade.downloads','select,insert,update,delete,truncate')
       or has_function_privilege(client,'public.record_game_count(text)','execute')
       or pg_has_role(client,'hih_arcade_writer','member') then raise exception 'Unexpected client permission'; end if;
  end loop;
  if has_function_privilege('authenticated','public.count_adult_play(text)','execute')
     or not has_function_privilege('anon','public.count_adult_play(text)','execute')
     or has_schema_privilege('hih_arcade_writer','hih_arcade','create') then
    raise exception 'Unexpected counter grants';
  end if;
end;
$checks$;
set local role anon;
do $test$
begin
  perform public.count_adult_play('visit');
  perform public.count_adult_play('visit');
  perform public.count_adult_play('chapter_8');
  perform public.count_adult_play('win_parking');
  begin
    perform public.count_adult_play('not_on_the_list');
    raise exception 'Invalid label accepted';
  exception when invalid_parameter_value then null;
  end;
  begin
    perform * from hih_arcade.daily;
    raise exception 'Public read allowed';
  exception when insufficient_privilege then null;
  end;
end;
$test$;
reset role;
select * from hih_arcade.daily where day_utc=(now() at time zone 'UTC')::date order by metric;
rollback;
