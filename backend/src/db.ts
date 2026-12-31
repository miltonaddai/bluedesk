import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
export const DATABASE_PATH = process.env.DATABASE_PATH ?? resolve(here, "../data/bluedesk.db");

mkdirSync(dirname(DATABASE_PATH), { recursive: true });
export const db = new DatabaseSync(DATABASE_PATH);
db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 3000;");

/** Runs `fn` in a transaction, rolling everything back if it throws. */
export function transaction<T>(fn: () => T): T {
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = fn();
    db.exec("COMMIT");
    return result;
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

/** Append new migrations to the end; never edit one that has shipped. */
const migrations = [
  `
  CREATE TABLE users (
    id            TEXT PRIMARY KEY,
    name          TEXT NOT NULL,
    email         TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at    TEXT NOT NULL
  );
  CREATE TABLE sessions (
    token_hash TEXT PRIMARY KEY,
    user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at TEXT NOT NULL
  );
  CREATE TABLE workspaces (
    id         TEXT PRIMARY KEY,
    name       TEXT NOT NULL,
    slug       TEXT NOT NULL UNIQUE,
    website    TEXT,
    channels   TEXT NOT NULL DEFAULT '[]',
    is_sample  INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );
  CREATE TABLE members (
    workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    user_id      TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role         TEXT NOT NULL CHECK (role IN ('Admin', 'Supervisor', 'Agent')),
    created_at   TEXT NOT NULL,
    PRIMARY KEY (workspace_id, user_id)
  );
  CREATE INDEX members_user ON members(user_id);
  CREATE TABLE invites (
    id           TEXT PRIMARY KEY,
    workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    email        TEXT NOT NULL,
    role         TEXT NOT NULL CHECK (role IN ('Admin', 'Supervisor', 'Agent')),
    token_hash   TEXT NOT NULL UNIQUE,
    expires_at   TEXT NOT NULL,
    created_at   TEXT NOT NULL,
    UNIQUE (workspace_id, email)
  );
  -- Every account can open the Sample Store; its team and tickets are fixed sample data.
  INSERT INTO workspaces (id, name, slug, website, channels, is_sample, created_at)
  VALUES ('ws_sample', 'Sample Store', 'sample-store', 'samplestore.example',
          '["chat","email","whatsapp","instagram"]', 1, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'));
  `,
];

const { user_version } = db.prepare("PRAGMA user_version").get() as { user_version: number };
for (let v = user_version; v < migrations.length; v++) {
  transaction(() => {
    db.exec(migrations[v]);
    db.exec(`PRAGMA user_version = ${v + 1}`);
  });
}
