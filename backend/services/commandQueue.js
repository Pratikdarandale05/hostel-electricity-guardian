'use strict';

const { getDb } = require('../database/db');

/**
 * Return the oldest pending command, or null.
 */
function getPendingCommand() {
  const db = getDb();
  const row = db
    .prepare(`SELECT * FROM commands WHERE status = 'pending' ORDER BY created_at ASC LIMIT 1`)
    .get();
  if (!row) return null;
  return {
    id: row.id,
    type: row.command_type,
    payload: row.payload ? JSON.parse(row.payload) : null,
    created_at: row.created_at,
  };
}

/**
 * Mark a command as acknowledged or rejected.
 */
function acknowledgeCommand(id, status, reason) {
  const db = getDb();
  db.prepare(
    `UPDATE commands
     SET status = ?, acknowledged_at = CURRENT_TIMESTAMP, acknowledged_by = ?
     WHERE id = ?`
  ).run(status, reason || null, id);
}

/**
 * Queue a new command and return its DB id.
 */
function queueCommand(type, payload) {
  const db = getDb();
  const payloadStr = payload ? JSON.stringify(payload) : null;
  const info = db
    .prepare(`INSERT INTO commands (command_type, payload, status) VALUES (?, ?, 'pending')`)
    .run(type, payloadStr);
  return info.lastInsertRowid;
}

/**
 * Get a command by id.
 */
function getCommandById(id) {
  return getDb()
    .prepare('SELECT * FROM commands WHERE id = ?')
    .get(id);
}

module.exports = { getPendingCommand, acknowledgeCommand, queueCommand, getCommandById };
