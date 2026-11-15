'use strict';

const { Router } = require('express');
const { controlValidator } = require('../middleware/validation');
const { queueCommand } = require('../services/commandQueue');
const { getSetting } = require('../database/db');
const ws = require('../websocket/wsServer');

const router = Router();

router.post('/', controlValidator, (req, res) => {
  const { mode, pin } = req.body;

  // Check if PIN is required
  const pinRequired = getSetting('PIN_REQUIRED') === 'true';
  if (pinRequired) {
    const correctPin = getSetting('CONTROL_PIN');
    if (!pin) {
      return res.status(401).json({ error: 'PIN required', message: 'Please provide the control PIN.' });
    }
    if (String(pin) !== String(correctPin)) {
      return res.status(403).json({ error: 'Invalid PIN', message: 'The PIN you entered is incorrect.' });
    }
  }

  // Queue the command with type 'SET_MODE' and payload string as mode
  const commandId = queueCommand('SET_MODE', mode);

  // Broadcast command_queued event
  ws.broadcast('command_queued', {
    command_id: commandId,
    type: 'SET_MODE',
    payload: mode,
    mode,
    status: 'pending',
  });

  res.json({
    success: true,
    command_id: commandId,
    status: 'pending',
    message: 'Command queued. Waiting for ESP32 acknowledgement.',
  });
});

module.exports = router;
