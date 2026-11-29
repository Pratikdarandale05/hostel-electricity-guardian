'use strict';

let Database;
try {
  Database = require('better-sqlite3');
} catch {
  Database = require('node:sqlite').DatabaseSync;
}
const path = require('path');
const fs = require('fs');

const DB_PATH = process.env.DB_PATH
  ? path.resolve(__dirname, '..', process.env.DB_PATH)
  : path.resolve(__dirname, '..', 'hostel-guardian.db');

let db;

function getDb() {
  if (!db) {
    db = new Database(DB_PATH);
    db.exec('PRAGMA journal_mode = WAL;');
    db.exec('PRAGMA foreign_keys = ON;');

    // Load and run schema
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    // Execute each statement separately
    const statements = schema
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0);
    for (const stmt of statements) {
      db.exec(stmt + ';');
    }

    // Insert default settings if not present
    const insertDefault = db.prepare(
      `INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)`
    );
    const defaults = [
      ['PIN_REQUIRED', process.env.PIN_REQUIRED || 'false'],
      ['CONTROL_PIN', process.env.CONTROL_PIN || '1234'],
      ['HEARTBEAT_TIMEOUT_MS', process.env.HEARTBEAT_TIMEOUT_MS || '15000'],
      ['ESP32_DEVICE_NAME', process.env.ESP32_DEVICE_NAME || 'Hostel-Electricity-Guardian'],
    ];
    for (const row of defaults) {
      insertDefault.run(...row);
    }

    console.log(`[DB] Database initialised at ${DB_PATH}`);
  }
  return db;
}

function getSetting(key) {
  const row = getDb().prepare('SELECT value FROM settings WHERE key = ?').get(key);
  return row ? row.value : null;
}

module.exports = { getDb, getSetting };
