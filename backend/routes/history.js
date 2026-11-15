'use strict';

const { Router } = require('express');
const { getDb } = require('../database/db');

const router = Router();

router.get('/', (req, res) => {
  const limit = Math.min(parseInt(req.query.limit || '100', 10), 500);
  const offset = parseInt(req.query.offset || '0', 10);
  const type = req.query.type || null;

  const db = getDb();

  let rows, total;
  if (type) {
    rows = db
      .prepare(
        `SELECT * FROM events WHERE event_type = ?
         ORDER BY timestamp DESC LIMIT ? OFFSET ?`
      )
      .all(type, limit, offset);
    total = db
      .prepare('SELECT COUNT(*) as count FROM events WHERE event_type = ?')
      .get(type).count;
  } else {
    rows = db
      .prepare('SELECT * FROM events ORDER BY timestamp DESC LIMIT ? OFFSET ?')
      .all(limit, offset);
    total = db.prepare('SELECT COUNT(*) as count FROM events').get().count;
  }

  res.json({ total, limit, offset, type: type || 'all', data: rows });
});

module.exports = router;
