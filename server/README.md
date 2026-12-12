# Optional play statistics and email requests

This optional backend is separate from the public GitHub Pages counters. Leave `VITE_STATS_URL` unset to keep this service disconnected. Enabling it requires a separate deployment and a new frontend build. The Worker has no public reporting endpoint or mailing function.

## What the numbers mean

Each consenting run gets a fresh random UUID. A player who restarts five times can count five times. You can measure how many starts reach a first paper, a defence and an ending. You cannot count unique people or link an email request to a specific playthrough by ID. People who decline sharing, lose connectivity or block the service are absent or partially counted. Treat the results as directional.

The **funnel** view includes only runs for which the service received a start. The publish value is the highest cumulative paper number received. It uses the first recorded finish time if a request is retried. The other milestones are flags. No device ID, referrer, IP address or browser information goes into D1. The hosting platform sees network requests and uses the connecting IP for temporary rate limits.

The **feedback** table stores a replay vote and an optional role under a random ID independent of the run. The same feedback ID updates the existing vote.

The **contacts** table records an email address, the UTC request time, a purpose code and a random unsubscribe token. It holds requests for H Index Hero updates only. It has no run ID. Never ask for an email to unlock gameplay or a reward. Before turning this on, publish the operator's contact details and a notice covering both choices, hosting, retention, withdrawal and deletion.

## Deploy when ready

Use a Cloudflare account with Workers and D1 access and a recent Node installation. The commands below run from `server/`. Use a separate database for this game.

1. Copy the example and create the database.

   ```sh
   cp wrangler.example.jsonc wrangler.jsonc
   npx wrangler@4 login
   npx wrangler@4 d1 create h-index-hero
   ```

2. Paste the returned database ID into the existing `DB` entry in `wrangler.jsonc`. If asked about automatic configuration, keep only one binding. Set `GAME_ORIGINS` to the exact browser origin, without a path or trailing slash. Separate several origins with commas. All repositories on the same GitHub Pages origin share that origin. Use a dedicated hostname for stronger isolation. Pick unused numeric rate-limit namespaces in the account.

3. Initialize the schema and deploy.

   ```sh
   npx wrangler@4 d1 execute h-index-hero --remote --file=schema.sql
   npx wrangler@4 deploy
   ```

4. Set `VITE_STATS_URL` to the resulting HTTPS Worker origin, without a trailing slash, in the environment that builds the game. For a local production build, run the following from the repository root with your own URL.

   ```sh
   VITE_STATS_URL=https://h-index-hero-stats.YOUR-SUBDOMAIN.workers.dev npm run build
   ```

   Deploy the rebuilt frontend. The origin is public. Never put Cloudflare account credentials, an API key or a mailing list in the frontend or repository.

5. With sharing off, verify the browser makes no requests to this service. Opt in, play one test run and check the report below. Test an email request separately with an address you control, then test the removal link.

## Read the results privately

Open the game's **D1 console** in Cloudflare or run these commands while signed in.

```sh
npx wrangler@4 d1 execute h-index-hero --remote --command="SELECT * FROM funnel"
npx wrangler@4 d1 execute h-index-hero --remote --command="SELECT count(*) AS update_requests FROM contacts"
```

For daily cohorts by UTC start date, use this query in the D1 console.

```sql
SELECT date(first_seen,'unixepoch') AS day, count(*) AS starts,
       count(*) FILTER (WHERE papers > 0) AS published,
       sum(defended) AS defences, count(seconds) AS finishes
FROM runs WHERE started = 1 GROUP BY day ORDER BY day DESC;
```

## Handle update requests

The form records a request. It cannot verify who controls the mailbox. Before sending updates, confirm ownership with a separate double opt-in process. The Worker sends no email. The list and the individual removal links are private. Run this query only in the signed-in D1 console, replacing the example hostname.

```sql
SELECT email, datetime(requested_at,'unixepoch') AS requested_utc, purpose,
       'https://h-index-hero-stats.YOUR-SUBDOMAIN.workers.dev/unsubscribe#' || removal_token AS removal_link
FROM contacts ORDER BY requested_at DESC;
```

Include the recipient's own removal link in each message and offer a way to reply. Opening the link shows a confirmation button. Pressing it deletes the matching request without displaying any address. To handle a direct removal request, delete the matching row in the D1 console. Honor removals in any external mail system too. This service does not sync external copies. Check the current table before each mailing and avoid retaining exports.

A daily job at 03:15 UTC removes runs and feedback aged 90 days and requests aged 12 months. Check trigger execution after deployment. Backups and any exports have their own retention. If disabling collection, remove the build setting and rebuild. Keep the unsubscribe endpoint and cleanup job available while you retain addresses.

## API and local tests

Players choose play sharing and email updates independently. The frontend sends JSON without credentials. A successful write, duplicate or removal returns HTTP 204. Invalid input returns 400 or 415. Origin checks return 403. Rate limiting returns 429. Storage failure returns 503. Origin checks control browser access. Other clients can forge requests. The configured limits allow approximately 120 play or deletion requests and six signup requests per minute per IP per Cloudflare location. Monitor usage and consider a separate challenge if signup abuse becomes a problem.

| POST path | JSON body |
| --- | --- |
| `/event` | `{"event":"publish","run":"<UUID v4>","value":2}`. Use `start`, `publish`, `defend` or `finish` and an integer from 0 to 999999. Finish uses elapsed seconds. |
| `/forget` | `{"run":"<UUID v4>"}` deletes a known run. Stop future sends for that ID first. |
| `/feedback` | `{"id":"<UUID v4>","rating":"yes","role":"private"}` accepts yes, maybe or no and phd, postdoc, faculty, other or private. |
| `/contact` | `{"email":"reader@example.test","consent":true}` |
| `/unsubscribe` | `{"token":"<UUID v4>"}` from the Worker-hosted confirmation page only. |

Run `node --test worker.test.mjs` with Node 24 for local in-memory SQLite tests. To exercise the Worker runtime without deploying, copy the example to `wrangler.jsonc`, enter a placeholder UUID for local use, and set `GAME_ORIGINS` to the local game origin. Then run the following.

```sh
npx wrangler@4 d1 execute h-index-hero --local --file=schema.sql
npx wrangler@4 dev --local
```

Use the printed local Worker URL for `VITE_STATS_URL` when starting the game. Keep local origins out of production configuration.

Cloudflare references include [D1 prepared statements](https://developers.cloudflare.com/d1/worker-api/prepared-statements/), [rate limiting](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/) and [scheduled handlers](https://developers.cloudflare.com/workers/runtime-apis/handlers/scheduled/).
