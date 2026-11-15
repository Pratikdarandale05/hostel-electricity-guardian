'use strict';

const { Router } = require('express');
const { getDb } = require('../database/db');

const router = Router();

router.get('/', (req, res) => {
  const limit = Math.min(parseInt(req.query.limit || '100', 10), 500);
  const offset = parseInt(req.query.offset || '0', 10);

  const db = getDb();
  const rows = db
    .prepare(
      `SELECT * FROM sensor_readings
       ORDER BY timestamp DESC
       LIMIT ? OFFSET ?`
    )
    .all(limit, offset);

  const total = db
    .prepare('SELECT COUNT(*) as count FROM sensor_readings')
    .get().count;

  res.json({ total, limit, offset, data: rows });
});

module.exports = router;
