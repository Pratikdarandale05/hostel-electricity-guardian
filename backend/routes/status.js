'use strict';

const { Router } = require('express');
const heartbeat = require('../services/heartbeatMonitor');
const ws = require('../websocket/wsServer');

const router = Router();

// In-memory device state updated by esp32 route
let _deviceState = {
  esp32_online: false,
  last_seen: null,
  relay_state: null,
  mode: null,
  motion: null,
  dark: null,
  distance: null,
  firmware_version: null,
  esp32_ip: null,
};

function updateDeviceState(partial) {
  _deviceState = { ..._deviceState, ...partial };
  ws.updateState(_deviceState);
}

function getDeviceState() {
  return { ..._deviceState };
}

router.get('/', (req, res) => {
  const state = getDeviceState();
  state.esp32_online = heartbeat.isOnline();
  state.last_seen = heartbeat.getLastSeen();
  res.json(state);
});

module.exports = router;
module.exports.updateDeviceState = updateDeviceState;
module.exports.getDeviceState = getDeviceState;
