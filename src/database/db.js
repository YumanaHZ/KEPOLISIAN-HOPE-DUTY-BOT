const fs = require('node:fs');
const path = require('node:path');
const Database = require('better-sqlite3');
const { config } = require('../config');

fs.mkdirSync(config.system.dataDir, { recursive: true });

const db = new Database(config.system.databasePath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS members (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      discord_id TEXT NOT NULL UNIQUE,
      discord_username TEXT NOT NULL,
      ic_name TEXT NOT NULL,
      rank TEXT NOT NULL,
      division TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'active',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS active_duties (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      discord_id TEXT NOT NULL UNIQUE,
      start_time TEXT NOT NULL,
      week_start TEXT NOT NULL,
      week_end TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'active',
      created_at TEXT NOT NULL,
      FOREIGN KEY (discord_id) REFERENCES members(discord_id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS duty_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      discord_id TEXT NOT NULL,
      discord_username TEXT NOT NULL,
      ic_name TEXT NOT NULL,
      rank TEXT NOT NULL,
      division TEXT NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      duration_minutes INTEGER NOT NULL,
      duration_text TEXT NOT NULL,
      week_start TEXT NOT NULL,
      week_end TEXT NOT NULL,
      sheet_name TEXT NOT NULL,
      stopped_by TEXT NOT NULL DEFAULT 'member',
      stop_reason TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (discord_id) REFERENCES members(discord_id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS settings (
      guild_id TEXT NOT NULL,
      key TEXT NOT NULL,
      value TEXT,
      updated_at TEXT NOT NULL,
      PRIMARY KEY (guild_id, key)
    );
  `);
}

function backupDatabase() {
  const backupName = `database-backup-${Date.now()}.sqlite`;
  const backupPath = path.join(config.system.dataDir, backupName);
  db.backup(backupPath);
  return backupPath;
}

module.exports = { db, initDatabase, backupDatabase };
