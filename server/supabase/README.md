# H-Index Hero · Historical playtest archive

For current statistics see [Play and downloads](ACTIVITY.md).

Public submissions to the historical table were disabled on 12 December 2026 in the dedicated H-Index Hero project. The local arcade game needs no Supabase project or environment variables. [setup.sql](setup.sql) now stops with an error so following obsolete instructions cannot create a new counter.

## Administrator access

Use the H-Index Hero project's SQL Editor as the table owner to run [report.sql](report.sql). It returns lifetime totals and one row per active UTC date. The **H-Index Hero · Family playtest** notebook also reads this archive. Its rolling 14-day chart will eventually show no activity. Any descriptions of automatic counting there refer to earlier builds.

| Report column | Historical event |
| --- | --- |
| `shared_runs` | New careers, called “starts” in the notebook |
| `first_papers` | First publications |
| `defences` | Completed thesis defences |
| `endings` | Career endings |
| `replay_yes`, `replay_maybe`, `replay_no` | Voluntary replay votes |

These are approximate event totals. Early versions counted opt-in careers. A later version counted milestones automatically. Offline play, blocked requests, multiple careers and the daily limit of 10,000 per metric affected the counts. Public submissions could also be imitated. The totals cannot establish attendance, identify unique players, determine ages, or link a vote to a particular career.

## How collection was stopped

[disable.sql](disable.sql) records the transaction already applied to the original project. It revokes anonymous execution of both the public function and its private helper, then requests a PostgREST schema refresh. The existing `authenticated` role already lacked execution privileges. Both roles were checked after the change. The transaction preserves the private table, access for the owner and the historical data.

If restoring a backup of that project, keep the restored API closed to clients and run the entire [disable.sql](disable.sql) transaction as `postgres` before exposing any services. It is safe to repeat on the original schema. It does not create missing objects or correct unrelated grants.

Run [verify.sql](verify.sql) as the owner to check effective privileges without changing any counts. Expect `archive checks passed`. Investigate any error before making a restored project available. Keep `hih_stats` out of the exposed API schemas. Do not restore an older setup script, grant execution to browser roles or publish database credentials.

## Remaining privacy considerations

- Old installed versions and open tabs can still attempt requests. Revoking a grant blocks database writes but cannot prevent network traffic or provider security logs. Close older tabs and reopen the current game online to update the cached version.
- The private table retains a UTC date, event label and total. It has no name, age, device identifier, contact information or individual play history. Clearing a device save does not alter historical totals. Individual contributions cannot be isolated.
- Restrict reports and exports to authorised administrators. Review whether the archive is still needed. The shutdown transaction leaves existing totals intact. Backups, exports and provider logs have separate retention arrangements.
