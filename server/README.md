# Playtest reporting

See [Play and downloads](supabase/ACTIVITY.md) for the adult opt-in activity dashboard and public download count. Standard play and the offline edition send no gameplay events.

## Earlier services

H-Index Hero runs without a server for player data. The game saves progress on the device. It sends no results, votes, player profiles or contact requests to either historical reporting system. The [game notice](../src/notice.js) explains the separate technical requests that happen when loading the hosted version.

## Historical daily totals

The [Supabase archive](supabase/README.md) contains instructions for the game administrator to read the old totals and check that public submissions remain disabled. The adult playtest writes to a separate table. Earlier builds may still try to submit events until people reopen the updated game. Those requests can reach the provider even though the database rejects them.

## Earlier Cloudflare Worker prototype

[worker.mjs](worker.mjs), [schema.sql](schema.sql) and the example configuration document a separate, disconnected prototype. It supported random playthrough identifiers, feedback and email updates. Deploying that prototype would introduce data collection outside the scope of the family game. Keep it disconnected and keep any old records or exports private.

The historical tests run locally with Node 24 from the repository root.

```sh
node --test server/worker.test.mjs
```

The test uses an in-memory SQLite database. The game requires no Worker, mailing list, database credentials or reporting endpoint.
