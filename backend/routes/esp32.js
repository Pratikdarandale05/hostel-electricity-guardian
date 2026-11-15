'use strict';

const { Router } = require('express');
const { telemetryValidator } = require('../middleware/validation');
const { getDb } = require('../database/db');
const { getPendingCommand, acknowledgeCommand, queueCommand } = require('../services/commandQueue');
const heartbeat = require('../services/heartbeatMonitor');
const ws = require('../websocket/wsServer');
const statusRoute = require('./status');

const router = Router();

// ─── POST /api/esp32/telemetry ────────────────────────────────────────────────
router.post('/telemetry', telemetryValidator, (req, res) => {
  const body = req.body;

  const pir_motion    = body.pir_motion    !== undefined ? Number(body.pir_motion)    : null;
  const ldr_dark      = body.ldr_dark      !== undefined ? Number(body.ldr_dark)      : null;
  const distance_cm   = body.distance_cm   !== undefined ? Number(body.distance_cm)   : null;
  const relay_state   = body.relay_state   !== undefined ? Number(body.relay_state)   : null;
  const mode          = body.mode          || null;
  const current_ma    = body.current_ma    !== undefined ? Number(body.current_ma)    : null;
  const voltage_v     = body.voltage_v     !== undefined ? Number(body.voltage_v)     : null;
  const esp32_ip      = body.esp32_ip      || null;
  const firmware_version = body.firmware_version || null;
  const uptime_seconds   = body.uptime_seconds   !== undefined ? Number(body.uptime_seconds) : null;

  // Persist to DB
  try {
    getDb()
      .prepare(
        `INSERT INTO sensor_readings
         (pir_motion, ldr_dark, distance_cm, relay_state, mode,
          current_ma, voltage_v, esp32_ip, firmware_version, uptime_seconds)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(pir_motion, ldr_dark, distance_cm, relay_state, mode,
           current_ma, voltage_v, esp32_ip, firmware_version, uptime_seconds);
  } catch (err) {
    console.error('[ESP32] DB insert error:', err.message);
  }

  // Update in-memory status
  statusRoute.updateDeviceState({
    esp32_online: true,
    last_seen: new Date().toISOString(),
    relay_state,
    mode,
    motion: pir_motion,
    dark: ldr_dark,
    distance: distance_cm,
    firmware_version,
    esp32_ip,
    uptime_seconds,
  });

  // Notify heartbeat monitor
  heartbeat.recordTelemetry();

  // Broadcast to WebSocket clients
  ws.broadcast('telemetry', {
    pir_motion, ldr_dark, distance_cm, relay_state, mode,
    current_ma, voltage_v, esp32_ip, firmware_version, uptime_seconds,
    timestamp: new Date().toISOString(),
  });

  // Return pending command if any
  const pending = getPendingCommand();
  if (pending) {
    return res.json({ command: { id: pending.id, type: pending.type, payload: pending.payload } });
  }
  res.json({ command: null });
});

// ─── POST /api/esp32/events ───────────────────────────────────────────────────
router.post('/events', (req, res) => {
  const { event_type, description, details } = req.body;

  if (!event_type) {
    return res.status(400).json({ error: 'event_type is required' });
  }

  const detailsStr = details ? (typeof details === 'string' ? details : JSON.stringify(details)) : null;

  try {
    getDb()
      .prepare(
        `INSERT INTO events (event_type, description, details) VALUES (?, ?, ?)`
      )
      .run(event_type, description || null, detailsStr);
  } catch (err) {
    console.error('[ESP32] Events DB error:', err.message);
  }

  ws.broadcast('event', { event_type, description, details, timestamp: new Date().toISOString() });

  res.json({ success: true });
});

// ─── POST /api/esp32/ack ──────────────────────────────────────────────────────
router.post('/ack', (req, res) => {
  const { command_id, status, reason } = req.body;

  if (!command_id || !status) {
    return res.status(400).json({ error: 'command_id and status are required' });
  }

  const allowedStatuses = ['acknowledged', 'rejected'];
  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({ error: `status must be one of: ${allowedStatuses.join(', ')}` });
  }

  try {
    acknowledgeCommand(Number(command_id), status, reason || null);
  } catch (err) {
    console.error('[ESP32] Ack DB error:', err.message);
    return res.status(500).json({ error: 'DB error' });
  }

  // Log to events
  try {
    getDb()
      .prepare(`INSERT INTO events (event_type, description) VALUES (?, ?)`)
      .run('command_ack', `Command ${command_id} ${status}${reason ? ': ' + reason : ''}`);
  } catch (_) {}

  ws.broadcast('command_ack', { command_id: Number(command_id), status, reason });

  res.json({ success: true, command_id: Number(command_id), status });
});

module.exports = router;
