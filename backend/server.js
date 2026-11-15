'use strict';

// ─── Environment ─────────────────────────────────────────────────────────────
require('dotenv').config();

const PORT    = parseInt(process.env.PORT || '3000', 10);
const HOST    = process.env.HOST || '0.0.0.0';
const SIMULATE = process.env.SIMULATE === 'true';

// ─── Core modules ─────────────────────────────────────────────────────────────
const http    = require('http');
const express = require('express');
const cors    = require('cors');
const helmet  = require('helmet');
const morgan  = require('morgan');
const rateLimit = require('express-rate-limit');

// ─── Database (initialise on import) ─────────────────────────────────────────
const { getDb } = require('./database/db');
getDb(); // ensure schema is applied before anything else

// ─── App setup ────────────────────────────────────────────────────────────────
const app = express();

app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false
}));
app.use(cors({ origin: '*' }));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(morgan('dev'));

// Rate limiter — generous for local IoT use
const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 600,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

// ─── Local network guard ───────────────────────────────────────────────────────
const { localNetwork } = require('./middleware/localNetwork');
app.use('/api', localNetwork);

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/health',   require('./routes/health'));
app.use('/api/status',   require('./routes/status'));
app.use('/api/sensors',  require('./routes/sensors'));
app.use('/api/history',  require('./routes/history'));
app.use('/api/energy',   require('./routes/energy'));
app.use('/api/settings', require('./routes/settings'));
app.use('/api/control',  require('./routes/control'));
app.use('/api/esp32',    require('./routes/esp32'));

// ─── Static files (serve built frontend if available) ────────────────────────
const path = require('path');
const fs = require('fs');
const frontendDist = path.resolve(__dirname, '../frontend/dist');

if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(frontendDist, 'index.html'));
  });
}

// 404 fallback
app.use((req, res) => {
  res.status(404).json({ error: 'Not found', path: req.path });
});

// Error handler
app.use((err, req, res, _next) => {
  console.error('[SERVER] Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error', message: err.message });
});

// ─── HTTP + WebSocket server ───────────────────────────────────────────────────
const server = http.createServer(app);

const wsServer = require('./websocket/wsServer');
wsServer.init(server);

// ─── Services ─────────────────────────────────────────────────────────────────
const heartbeat = require('./services/heartbeatMonitor');
heartbeat.start();

if (SIMULATE) {
  const simulator = require('./services/simulator');
  simulator.start();
}

// ─── Start listening ───────────────────────────────────────────────────────────
server.listen(PORT, HOST, () => {
  console.log('');
  console.log('╔══════════════════════════════════════════════════════╗');
  console.log('║       Hostel Electricity Guardian — Backend           ║');
  console.log('╠══════════════════════════════════════════════════════╣');
  console.log(`║  HTTP  : http://${HOST}:${PORT}                      `);
  console.log(`║  WS    : ws://${HOST}:${PORT}                        `);
  console.log(`║  Mode  : ${SIMULATE ? 'SIMULATION 🤖' : 'LIVE 🔌'}                              `);
  console.log('╚══════════════════════════════════════════════════════╝');
  console.log('');
  console.log('[SERVER] API endpoints:');
  console.log(`  GET  http://localhost:${PORT}/api/health`);
  console.log(`  GET  http://localhost:${PORT}/api/status`);
  console.log(`  GET  http://localhost:${PORT}/api/sensors`);
  console.log(`  GET  http://localhost:${PORT}/api/history`);
  console.log(`  GET  http://localhost:${PORT}/api/energy`);
  console.log(`  GET  http://localhost:${PORT}/api/settings`);
  console.log(`  POST http://localhost:${PORT}/api/control`);
  console.log(`  POST http://localhost:${PORT}/api/esp32/telemetry`);
  console.log(`  POST http://localhost:${PORT}/api/esp32/events`);
  console.log(`  POST http://localhost:${PORT}/api/esp32/ack`);
  console.log('');
});

// ─── Graceful shutdown ─────────────────────────────────────────────────────────
function shutdown(signal) {
  console.log(`\n[SERVER] ${signal} received — shutting down gracefully...`);
  heartbeat.stop();
  server.close(() => {
    console.log('[SERVER] HTTP server closed.');
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 5000);
}

process.on('SIGINT',  () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('uncaughtException', (err) => {
  console.error('[SERVER] Uncaught exception:', err);
});
process.on('unhandledRejection', (reason) => {
  console.error('[SERVER] Unhandled rejection:', reason);
});
