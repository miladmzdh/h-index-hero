-- Retired on 12 December 2026. Never provision counters in a new game.
-- Leave this guard at the old path so stale setup instructions fail closed.
do $retired$
begin
  raise exception 'H-Index Hero reporting is retired. No database setup is required.'
    using hint = 'For the historical archive, see server/supabase/README.md.';
end;
$retired$;
