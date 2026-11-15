'use strict';

const { getDb } = require('../database/db');
const ws = require('../websocket/wsServer');

const TIMEOUT_MS = parseInt(process.env.HEARTBEAT_TIMEOUT_MS || '15000', 10);

let lastTelemetryTime = null;
let esp32Online = false;
let intervalHandle = null;

/**
 * Called by esp32 route every time valid telemetry arrives.
 */
function recordTelemetry() {
  const wasOffline = !esp32Online;
  lastTelemetryTime = Date.now();

  if (wasOffline) {
    esp32Online = true;
    console.log('[HEARTBEAT] ESP32 reconnected.');
    ws.broadcast('esp32_reconnected', { timestamp: new Date().toISOString() });
    ws.updateState({ esp32_online: true });

    try {
      getDb()
        .prepare(`INSERT INTO events (event_type, description) VALUES (?, ?)`)
        .run('esp32_reconnected', 'ESP32 reconnected after being offline');
    } catch (e) {
      console.error('[HEARTBEAT] DB log error:', e.message);
    }
  }
}

function start() {
  if (intervalHandle) return;
  intervalHandle = setInterval(() => {
    if (!lastTelemetryTime) return; // No data yet — don't mark offline prematurely

    const elapsed = Date.now() - lastTelemetryTime;
    if (elapsed > TIMEOUT_MS && esp32Online) {
      esp32Online = false;
      console.warn(`[HEARTBEAT] ESP32 offline — no telemetry for ${Math.round(elapsed / 1000)}s`);
      ws.broadcast('esp32_offline', {
        last_seen: new Date(lastTelemetryTime).toISOString(),
        elapsed_ms: elapsed,
      });
      ws.updateState({ esp32_online: false });

      try {
        getDb()
          .prepare(`INSERT INTO events (event_type, description) VALUES (?, ?)`)
          .run('esp32_offline', `No telemetry for ${Math.round(elapsed / 1000)} seconds`);
      } catch (e) {
        console.error('[HEARTBEAT] DB log error:', e.message);
      }
    }
  }, 3000); // Check every 3 s

  console.log(`[HEARTBEAT] Monitor started (timeout=${TIMEOUT_MS}ms)`);
}

function stop() {
  if (intervalHandle) {
    clearInterval(intervalHandle);
    intervalHandle = null;
  }
}

function isOnline() {
  return esp32Online;
}

function getLastSeen() {
  return lastTelemetryTime ? new Date(lastTelemetryTime).toISOString() : null;
}

module.exports = { start, stop, recordTelemetry, isOnline, getLastSeen };
