-- Applied on 12 December 2026 to the dedicated H-Index Hero archive.
-- Repeat only on that schema or a restored copy. Run as postgres.
begin;
revoke execute on function public.record_game_count(text) from anon;
revoke execute on function hih_stats.increment(text) from anon;
notify pgrst, 'reload schema';
commit;
