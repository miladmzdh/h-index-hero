-- Aggregate only. The earlier hih_stats schema and its closed RPC remain untouched.
-- Apply once in the dedicated H-Index Hero project as the database owner.
create schema hih_arcade;
revoke all on schema hih_arcade from public, anon, authenticated, service_role;
create role hih_arcade_writer nologin noinherit nobypassrls;
grant hih_arcade_writer to postgres;
grant usage on schema hih_arcade to hih_arcade_writer, anon;

create table hih_arcade.daily (
  day_utc date not null,
  metric text not null,
  total integer not null check (total between 1 and 10000),
  primary key (day_utc,metric)
);
alter table hih_arcade.daily enable row level security;
revoke all on hih_arcade.daily from public, anon, authenticated, service_role;
grant select,insert,update(total) on hih_arcade.daily to hih_arcade_writer;
create policy record_daily on hih_arcade.daily for all to hih_arcade_writer
  using (true) with check (true);

-- Only this narrowly privileged non-login role may change daily totals.
-- The client cannot set a date, an amount or any free-form attribute.
create function hih_arcade.add_activity(label text)
returns void language plpgsql volatile security definer set search_path = ''
as $activity$
begin
  if label is null or label not in (
    'visit','start','continue','published','defend','finish',
    'chapter_1','chapter_2','chapter_3','chapter_4','chapter_5','chapter_6','chapter_7','chapter_8',
    'play_read','play_publish','play_parking','play_moving','play_lab','play_data','play_inbox','play_dragon',
    'win_read','win_publish','win_parking','win_moving','win_lab','win_data','win_inbox','win_dragon'
  ) then
    raise exception 'Unsupported activity' using errcode = '22023';
  end if;
  insert into hih_arcade.daily as d(day_utc,metric,total)
    values ((now() at time zone 'UTC')::date,label,1)
  on conflict (day_utc,metric) do update set total=d.total+1 where d.total<10000;
end;
$activity$;
grant create on schema hih_arcade to hih_arcade_writer;
alter function hih_arcade.add_activity(text) owner to hih_arcade_writer;
revoke create on schema hih_arcade from hih_arcade_writer;
revoke all on function hih_arcade.add_activity(text) from public, anon, authenticated, service_role;
grant execute on function hih_arcade.add_activity(text) to anon;

create function public.count_adult_play(label text)
returns void language sql volatile security invoker set search_path = ''
as $api$ select hih_arcade.add_activity(label); $api$;
revoke all on function public.count_adult_play(text) from public, anon, authenticated, service_role;
grant execute on function public.count_adult_play(text) to anon;
notify pgrst, 'reload schema';
