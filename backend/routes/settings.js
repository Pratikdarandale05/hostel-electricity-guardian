'use strict';

const { Router } = require('express');
const { getDb } = require('../database/db');

const router = Router();

router.get('/', (req, res) => {
  const rows = getDb().prepare('SELECT key, value, updated_at FROM settings').all();
  const settings = {};
  for (const row of rows) {
    settings[row.key] = { value: row.value, updated_at: row.updated_at };
  }
  res.json({ settings });
});

router.post('/', (req, res) => {
  const { key, value } = req.body;

  if (!key || value === undefined) {
    return res.status(400).json({ error: 'key and value are required' });
  }

  const db = getDb();
  db.prepare(
    `INSERT INTO settings (key, value, updated_at)
     VALUES (?, ?, CURRENT_TIMESTAMP)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
  ).run(String(key), String(value));

  res.json({ success: true, key, value: String(value) });
});

module.exports = router;
