'use strict';

const http = require('http');

const BASE_URL = `http://127.0.0.1:${process.env.PORT || 3000}`;

// Simulator internal state
let simState = {
  pir_motion: 0,
  ldr_dark: 0,
  distance_cm: 300,
  relay_state: 0,
  mode: 'AUTO',
  uptime_seconds: 0,
  firmware_version: 'SIMULATOR-1.0',
  esp32_ip: '192.168.1.100',
};

let simTick = 0;

function computeAutoRelay() {
  // AUTO: relay ON if dark AND motion detected
  if (simState.mode === 'AUTO') {
    return simState.ldr_dark && simState.pir_motion ? 1 : 0;
  }
  if (simState.mode === 'MANUAL_ON') return 1;
  if (simState.mode === 'MANUAL_OFF') return 0;
  return 0;
}

function evolveState() {
  simTick++;
  simState.uptime_seconds += 2;

  // Motion: randomly toggle every ~10 s (5 ticks)
  if (simTick % 5 === 0) {
    simState.pir_motion = Math.random() > 0.4 ? 1 : 0;
  }

  // LDR darkness: randomly toggle every ~20 s (10 ticks)
  if (simTick % 10 === 0) {
    simState.ldr_dark = Math.random() > 0.5 ? 1 : 0;
  }

  // Distance: drift between 50 and 400 cm
  simState.distance_cm = Math.max(
    10,
    Math.min(400, simState.distance_cm + (Math.random() - 0.5) * 40)
  );
  simState.distance_cm = Math.round(simState.distance_cm * 10) / 10;

  // Recalculate relay for AUTO
  simState.relay_state = computeAutoRelay();
}

function postJson(path, body) {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify(body);
    const options = {
      hostname: '127.0.0.1',
      port: parseInt(process.env.PORT || '3000', 10),
      path,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload),
        // Spoof local IP so localNetwork middleware passes
        'X-Forwarded-For': '127.0.0.1',
      },
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          // If server returns a pending command, apply mode change
          if (json.command && json.command.type) {
            const cmd = json.command;
            console.log(`[SIMULATOR] Received command id=${cmd.id} type=${cmd.type} payload=${cmd.payload}`);
            const targetMode = (cmd.type === 'SET_MODE' && cmd.payload) ? cmd.payload : cmd.type;
            if (['AUTO', 'MANUAL_ON', 'MANUAL_OFF'].includes(targetMode)) {
              simState.mode = targetMode;
              simState.relay_state = computeAutoRelay();
            }
            // Acknowledge command
            postJson('/api/esp32/ack', {
              command_id: cmd.id,
              status: 'acknowledged',
              reason: 'Simulator applied command: ' + targetMode,
            }).catch(() => {});
          }
        } catch (_) {}
        resolve();
      });
    });

    req.on('error', (err) => {
      // Server may not be ready yet — suppress during startup
      reject(err);
    });

    req.write(payload);
    req.end();
  });
}

let intervalHandle = null;

function start() {
  if (intervalHandle) return;
  console.log('[SIMULATOR] Starting simulation mode — posting telemetry every 2s');

  // Delay first tick by 1.5 s to let the server finish starting
  setTimeout(() => {
    intervalHandle = setInterval(async () => {
      evolveState();
      try {
        await postJson('/api/esp32/telemetry', { ...simState });
      } catch (err) {
        console.warn(`[SIMULATOR] Telemetry post failed: ${err.message}`);
      }

      // Occasionally emit events
      if (simTick % 5 === 0 && simState.pir_motion) {
        try {
          await postJson('/api/esp32/events', {
            event_type: 'motion_detected',
            description: `Motion detected (sim), relay=${simState.relay_state}`,
          });
        } catch (_) {}
      }
    }, 2000);
  }, 1500);
}

function stop() {
  if (intervalHandle) {
    clearInterval(intervalHandle);
    intervalHandle = null;
  }
}

module.exports = { start, stop };
