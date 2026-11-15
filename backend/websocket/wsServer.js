'use strict';

const { WebSocketServer, OPEN } = require('ws');

let wss = null;
// Shared state snapshot broadcast with 'connected' on new connection
let _currentState = {};

function init(httpServer) {
  wss = new WebSocketServer({ server: httpServer });

  wss.on('connection', (ws, req) => {
    const ip = req.socket.remoteAddress;
    console.log(`[WS] Client connected from ${ip}. Total clients: ${wss.clients.size}`);

    // Send current state immediately on connect
    const greeting = JSON.stringify({
      type: 'connected',
      data: { message: 'Connected to Hostel Electricity Guardian', state: _currentState },
      timestamp: new Date().toISOString(),
    });
    if (ws.readyState === OPEN) ws.send(greeting);

    ws.on('message', (raw) => {
      // Currently clients don't send commands via WS; log anyway
      console.log(`[WS] Message from ${ip}:`, raw.toString().slice(0, 200));
    });

    ws.on('close', () => {
      console.log(`[WS] Client disconnected from ${ip}. Remaining: ${wss.clients.size}`);
    });

    ws.on('error', (err) => {
      console.error(`[WS] Error from ${ip}:`, err.message);
    });
  });

  console.log('[WS] WebSocket server initialised');
  return wss;
}

/**
 * Broadcast a typed message to every connected client.
 * @param {string} type - Event type string
 * @param {object} data - Payload
 */
function broadcast(type, data) {
  if (!wss) return;
  const msg = JSON.stringify({ type, data, timestamp: new Date().toISOString() });
  let sent = 0;
  for (const client of wss.clients) {
    if (client.readyState === OPEN) {
      client.send(msg);
      sent++;
    }
  }
  return sent;
}

/**
 * Update cached state so new connections get it.
 */
function updateState(partial) {
  _currentState = { ..._currentState, ...partial };
}

function getClientCount() {
  return wss ? wss.clients.size : 0;
}

module.exports = { init, broadcast, updateState, getClientCount };
