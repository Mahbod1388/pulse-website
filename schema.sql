-- PULSE accounts. Create once:  wrangler d1 execute pulse-db --remote --file=schema.sql
CREATE TABLE IF NOT EXISTS users (
  id         TEXT PRIMARY KEY,
  email      TEXT UNIQUE NOT NULL,
  name       TEXT NOT NULL DEFAULT '',
  google_sub TEXT UNIQUE,
  handle     TEXT UNIQUE,
  bio        TEXT NOT NULL DEFAULT '',
  is_public  INTEGER NOT NULL DEFAULT 0,   -- profiles are private until the person turns this on
  created    INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS login_codes (
  email   TEXT PRIMARY KEY,
  code_h  TEXT NOT NULL,                   -- hash of the 6-digit code (never the code itself)
  link_h  TEXT NOT NULL,                   -- hash of the one-time link token
  ch      TEXT NOT NULL DEFAULT '',         -- sha256 of a secret the app keeps; the link only works with it
  expires INTEGER NOT NULL,
  tries   INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS login_codes_link ON login_codes(link_h);
CREATE TABLE IF NOT EXISTS sessions (
  h       TEXT PRIMARY KEY,                -- hash of the session token (the token itself is never stored)
  user_id TEXT NOT NULL,
  created INTEGER NOT NULL,
  expires INTEGER NOT NULL,
  ua      TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id);
CREATE TABLE IF NOT EXISTS stats (
  user_id TEXT PRIMARY KEY,
  json    TEXT NOT NULL,
  updated INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS rl (k TEXT PRIMARY KEY, n INTEGER NOT NULL, reset INTEGER NOT NULL);

-- Username and password sign-in (no email needed)
CREATE TABLE IF NOT EXISTS pw (username TEXT PRIMARY KEY, user_id TEXT NOT NULL, salt TEXT NOT NULL, hash TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS pw_user ON pw(user_id);
