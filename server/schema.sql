-- Each run has an independent random ID. No player accounts or user fingerprints.
CREATE TABLE IF NOT EXISTS runs (
  id TEXT PRIMARY KEY NOT NULL,
  first_seen INTEGER NOT NULL DEFAULT (unixepoch()),
  started INTEGER NOT NULL DEFAULT 0,
  papers INTEGER NOT NULL DEFAULT 0,
  defended INTEGER NOT NULL DEFAULT 0,
  seconds INTEGER
);
CREATE INDEX IF NOT EXISTS runs_by_time ON runs(first_seen);

-- A separate response ID lets a player revise their answer without identifying a run.
CREATE TABLE IF NOT EXISTS feedback (
  id TEXT PRIMARY KEY NOT NULL,
  rating TEXT NOT NULL CHECK (rating IN ('yes','maybe','no')),
  role TEXT NOT NULL CHECK (role IN ('phd','postdoc','faculty','other','private')),
  submitted_at INTEGER NOT NULL DEFAULT (unixepoch())
);
CREATE INDEX IF NOT EXISTS feedback_by_time ON feedback(submitted_at);

-- Separate requests to hear about game updates. No game data or run ID.
CREATE TABLE IF NOT EXISTS contacts (
  email TEXT PRIMARY KEY NOT NULL COLLATE NOCASE,
  requested_at INTEGER NOT NULL DEFAULT (unixepoch()),
  purpose TEXT NOT NULL DEFAULT 'game-updates-v1',
  removal_token TEXT NOT NULL UNIQUE
);
CREATE INDEX IF NOT EXISTS contacts_by_time ON contacts(requested_at);

-- A late or lost START cannot create a completed run with no corresponding start.
CREATE VIEW IF NOT EXISTS funnel AS
SELECT count(*) AS starts,
       count(*) FILTER (WHERE papers > 0) AS published,
       coalesce(sum(papers), 0) AS total_papers,
       count(*) FILTER (WHERE defended = 1) AS defences,
       count(seconds) AS finishes,
       round(100.0 * count(seconds) / nullif(count(*), 0), 1) AS finish_percent,
       round(avg(seconds), 1) AS mean_finish_seconds
FROM runs
WHERE started = 1;
