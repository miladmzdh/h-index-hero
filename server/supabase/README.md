# Private H-Index Hero playtest counts

Online play on GitHub Pages automatically counts new careers, first papers, completed defences and career endings. The separate “Would you play again?” vote is voluntary. The public game can increment one counter at a time. Only authorised project staff with database access can read the results.

Players accept the terms and acknowledge the [privacy notice](../../src/notice.js) before playing. This version uses a local profile with a fictional nickname. It requires no sign-in or email and does not verify identities. The private table holds only a UTC day, one of seven labels and a total. Service providers may keep network details, including IP addresses, in operational logs.

Daily totals remain until the project owner deletes them. Clearing a local profile leaves those totals intact. The team cannot identify or remove one player's contribution.

## Owner access

Open **H-Index Hero · Family playtest** in the game's Supabase project. Run all cells for totals and a 14-day chart. The notebook calls the first column of counts “starts”. The SQL file keeps the original name “shared_runs”.

## Set up a fresh deployment

1. In the [Supabase Dashboard](https://supabase.com/dashboard/new), select a separate H-Index Hero organization. Create `h-index-hero` in North EU (Stockholm). Choose the Free plan if available and check the quoted cost. Keep the database password private.
2. Verify that the new project has no application tables. Keep the Data API enabled with `public` exposed and `hih_stats` private. Open **SQL Editor** as `postgres`.
3. Run [setup.sql](setup.sql) once as a complete script. It creates a private table, a restricted writer role and a single public function. A name conflict aborts setup. Avoid reusing a shared application database.
4. Run all of [verify.sql](verify.sql) together before launch. It checks access restrictions, invalid values, expected increments and the daily cap, then rolls back the test data. Review the project's Security Advisor before launch.
5. Copy the project URL from **Connect** and its **publishable** key from **Settings → API Keys** into a local `.env.local` file at the repository root. Replace the sample values. The URL has no trailing slash.

   ```dotenv
   VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_YOUR_PUBLIC_KEY
   ```

6. Use `npm run build` to read these settings. Leave both variables unset for local play without reporting. For GitHub Pages, set the values in `scripts/pages.mjs`, which overrides local settings, then run `npm run pages` and publish. If the owner changes, first update the origin in SQL and security tests and the share link in `src/family.js`.

**Every `VITE_` value used by the app is public.** Never put a database password, secret key, service role key or GitHub token in the frontend.

## Read results privately

Run [report.sql](report.sql) in **SQL Editor** for lifetime totals followed by each active UTC day. Keep CSV exports private. The public game has no read endpoint.

| Report column | Event sent | When counted |
|---|---|---|
| `shared_runs` | `start` | A new career begins |
| `first_papers` | `published` | The first paper is published |
| `defences` | `defend` | The player earns a doctorate |
| `endings` | `finish` | The player chooses a career ending |
| `replay_yes`, `replay_maybe`, `replay_no` | `yes`, `maybe`, `no` | The player sends a vote |

Use the numbers as estimates. Someone can start multiple careers or finish a week after starting. Resuming a save skips past milestones. Lost events are never queued or replayed. A day can have more endings than starts. Unique player counts, individual completion rates and links between votes and careers are unavailable. Earlier versions counted only careers that opted in, so use care when comparing dates across versions. The former public counter's totals are separate.

## Check the live connection

Opening the title screen or reading the notice should send no events. Starting a new career online sends `start`. To test the live endpoint without incrementing a counter, load the two environment variables in your shell and submit an invalid label.

```sh
curl -i -X POST "$VITE_SUPABASE_URL/rest/v1/rpc/record_game_count" \
  -H "apikey: $VITE_SUPABASE_PUBLISHABLE_KEY" \
  -H "Content-Type: application/json" \
  -H "Origin: https://miladmzdh.github.io" \
  --data '{"metric":"invalid"}'
```

Expect HTTP 400 with code `22023` and “Unknown milestone”. That confirms validation left counts unchanged. A valid POST such as `{"metric":"start"}` returns a 2xx status with no counts and contributes to the day's total.

## Limits and shutdown

The browser sends a public key. The server checks the request method and the GitHub Pages origin, which is shared by all projects under this GitHub username. These checks reduce accidental submissions. Other clients can imitate them. Each metric stops incrementing at 10,000 per UTC day. This cap limits totals and provides no traffic or billing protection. Use the results for informal playtesting. Monitor project usage and add a rate-limiting gateway if abuse becomes a concern.

To stop submissions immediately, run the following in the project's SQL Editor. Existing daily totals remain private. To stop requests from new builds, remove the two assignments in `scripts/pages.mjs`, unset both variables in the build environment and any local environment files, then rebuild and publish. The game will display the local privacy notice and offer manual summary sharing.

```sql
revoke execute on function public.record_game_count(text) from anon;
notify pgrst, 'reload schema';
```

For details see [Supabase API keys](https://supabase.com/docs/guides/getting-started/api-keys), [database functions](https://supabase.com/docs/guides/database/functions), [Data API access](https://supabase.com/docs/guides/api/securing-your-api) and [PostgREST request settings](https://docs.postgrest.org/en/stable/references/transactions.html).
