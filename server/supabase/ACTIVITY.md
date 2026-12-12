# H-Index Hero · Play and downloads

Open **H-Index Hero · Play and downloads** under Notebooks in the dedicated Supabase project. Run the cells to see the latest totals. Access belongs to authorised project members with database permissions. The game has no reporting dashboard or read key. The public download figure is also available through GitHub’s Releases API.

## What the numbers mean

- A session starts only when a solo adult selects **Share for this session**. No request fires on a page view, a choice to play privately, an age category selection or a consent decline. Sessions, new careers and resumes are separate. One person can contribute several sessions. Multiple people may play without any contribution.
- A game opening is a board launch from story or free play. A confirmed finish includes assisted play. An in-board retry does not open a second board. Starting a new round does. The stats omit scores, characters, moves, research fields and story choices.
- The eight chapter totals count completion transitions. First publication, doctorate and ending are milestone views of events that also complete chapters. Do not add them together as different players. Counts have no link between days or between two actions. They cannot establish a conversion or dropout rate.
- Each UTC date and allowed event label has one row. The browser sends the label in a POST body without credentials or a referrer. Missed events are never queued. The public counter cannot verify genuine play and can be imitated or blocked. Totals stop at 10,000 per day per label. These are playtest estimates.
- Once an hour at minute 57 UTC, the database reads public GitHub release metadata and stores the latest cumulative ZIP total for the UTC day. The scheduled job is `hih-public-zip-count`. This counts downloads from release assets named `h-index-hero-offline.zip`, including repeat requests. It excludes the original Pages ZIP, copies shared privately, GitHub source archives and home-screen installations. No offline session is measured. A download does not demonstrate installation or play. When a check fails the last good reading remains visible. Avoid deleting or replacing existing release assets.

## Deployment and verification

The dedicated project already contains the two applied migrations. The SQL files reproduce the final schema for a fresh project. Keep the historical [archive](README.md) closed.

1. As owner, apply [activity.sql](activity.sql) and [downloads.sql](downloads.sql) in order, within a transaction. The download function checks the fixed public repository and expects a published ZIP. Keep `hih_arcade` and `hih_github` outside the Data API schema list. The latter holds an owner-only HTTP extension and the hourly refresh function.
2. Run [check-activity.sql](check-activity.sql) as a single transaction. It validates browser permissions, an invalid label and valid increments, then rolls back the test data. Review database security advisors.
3. For the live site only, [public-client.mjs](../../scripts/public-client.mjs) contains the project RPC URL and a publishable key. Never substitute a server secret. The hosted build permits connections only to that endpoint. The app enables the flow only on the official HTTPS project path.
4. [dashboard.mjs](dashboard.mjs) defines the saved notebook. Its queries run independently in the authorised dashboard. The old Family playtest notebook still shows only historical totals.
5. The [release workflow](../../.github/workflows/offline-release.yml) uses the repository’s temporary workflow token to publish each distinct checked-in ZIP once. Verify the SHA-256 digest on GitHub and check the latest release URL before sending it. A test download also increments the public total.

For an immediate reading, run `select hih_github.refresh_downloads();` as the database owner. For a temporary stop, revoke execute on `public.count_adult_play(text)` and `hih_arcade.add_activity(text)` from `anon`, then update the web build and notice. To stop the separate hourly check use `select cron.unschedule('hih-public-zip-count');`. These actions leave existing totals in place.

## Privacy boundary

GitHub and Supabase handle normal network requests and may retain service logs with IP addresses. Limit administrator access, review provider retention and avoid exporting logs or combining data to identify people. The daily activity table has no IP address, account, player or device ID, timestamp of play, age, session identifier or event history. Optional sharing ends on withdrawal, page hiding, going offline, reloading or returning from play to the title. No preference for sharing is saved. The audience screen is self-declared. Keep family play private and use the local edition for younger players. Review the [privacy checklist](../../docs/PRIVACY_REVIEW.md) before wider distribution.
