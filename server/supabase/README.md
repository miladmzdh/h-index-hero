# Private H-Index Hero playtest counts

The public game can increment one counter at a time. Only the project team with database access can read the totals. Each database row contains a UTC date, one of seven fixed labels and an integer. The labels cover shared starts, first papers, defences, endings and the three answers to “Would you play again?”

No player account is required. The table contains no names, contact details, run identifiers, game saves, personal choices, device data or precise event times. Hosting providers can still see connection information such as IP addresses and keep operational logs. The database retains daily totals until the owner removes them. There is no way to match an individual to a previous increment.

## Owner access

The live project already has a saved **H-Index Hero · Playtest results** notebook. Open it from the Supabase project, then run all cells for the totals and a 14-day chart. The project is separate from other organizations.

## Set up a fresh deployment

1. In the [Supabase Dashboard](https://supabase.com/dashboard/new), use a separate organization for H-Index Hero. Choose the Free plan if available. Create a dedicated project named `h-index-hero` in North EU (Stockholm). Check the quoted cost before creating it. Keep the generated database password private.
2. Open that project's **SQL Editor** as `postgres`. Confirm you are in the new game project. Check that the Table Editor is empty of application tables. Keep the Data API enabled with `public` exposed. Keep `hih_stats` out of the exposed schemas.
3. Run [setup.sql](setup.sql) once as a complete script. It creates a private table, a restricted writer role and a single public function. A name conflict aborts setup. Avoid reusing a shared application database.
4. Run all of [verify.sql](verify.sql) together before launch. It checks access restrictions, invalid values, expected increments and the daily cap, then rolls back the test data. Review the project's Security Advisor before launch.
5. Copy the project URL from **Connect** and its **publishable** key from **Settings → API Keys** into a local `.env.local` file at the repository root. Replace the sample values. The URL has no trailing slash.

   ```dotenv
   VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_YOUR_PUBLIC_KEY
   ```

6. Use `npm run build` for the environment-configured build. For the checked-in Pages build, set the two public values in `scripts/pages.mjs`, which explicitly overrides local settings, then run `npm run pages` and publish the regenerated game. If using a different GitHub Pages owner, update the exact origin in the SQL and security tests first. Every `VITE_` value used by the app is visible to visitors. Never put a database password, secret key, service role key or GitHub token in the frontend. Keep both variables unset and use `npm run build` for a local-only build.

## Read results privately

Open the project in Supabase, paste [report.sql](report.sql) into **SQL Editor** and run it. Save the query for later use. The top row contains lifetime totals. Each following row shows one active date in UTC. Export the query result as CSV if needed and keep the export private. The public game has no endpoint for reading these results.

Each opt-in career can mark up to four stages. A player can play multiple careers. Enabling sharing later can count previously reached stages on the day sharing starts. Missed connections can leave gaps. Replay votes are independent tallies. Avoid inferring unique players or linking votes to careers. The old public tallies are separate.

## Check the live connection

With sharing off, verify that starting a game makes no request to the database. If you want to test the live endpoint without recording an event, use the following request with the two environment variables loaded in your shell.

```sh
curl -i -X POST "$VITE_SUPABASE_URL/rest/v1/rpc/record_game_count" \
  -H "apikey: $VITE_SUPABASE_PUBLISHABLE_KEY" \
  -H "Content-Type: application/json" \
  -H "Origin: https://miladmzdh.github.io" \
  --data '{"metric":"invalid"}'
```

Expect HTTP 400 with the code `22023` and “Unknown milestone”. That response confirms the request reached the validation step and left counts unchanged. A valid POST carries only `{"metric":"start"}` or one of `published`, `defend`, `finish`, `yes`, `maybe`, `no`. A successful call returns a 2xx status with no counts. A valid test event would permanently add to the day's total.

## Limits and shutdown

The browser sends a public key. The server checks the request method and the GitHub Pages origin, which is shared by all projects under this GitHub username. These checks reduce accidental submissions. Other clients can imitate them. Each metric stops incrementing at 10,000 per UTC day. This cap limits totals and provides no traffic or billing protection. Use the results for informal playtesting. Monitor project usage and add a rate-limiting gateway if abuse becomes a concern.

To stop submissions immediately, run the following in the project's SQL Editor. Rebuild the game without both environment variables to remove the option on new loads. Existing daily totals remain private.

```sql
revoke execute on function public.record_game_count(text) from anon;
notify pgrst, 'reload schema';
```

For details see [Supabase API keys](https://supabase.com/docs/guides/getting-started/api-keys), [database functions](https://supabase.com/docs/guides/database/functions), [Data API access](https://supabase.com/docs/guides/api/securing-your-api) and [PostgREST request settings](https://docs.postgrest.org/en/stable/references/transactions.html).
