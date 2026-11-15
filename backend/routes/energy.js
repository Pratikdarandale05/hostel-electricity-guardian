'use strict';

const { Router } = require('express');
const router = Router();

router.get('/', (req, res) => {
  res.json({
    acs712_connected: false,
    voltage_configured: false,
    message:
      'ACS712 not connected. Voltage measurement not configured. Energy data unavailable.',
    future_integration: {
      current_sensor: 'ACS712 5A/20A/30A',
      voltage_sensor: 'ZMPT101B or resistive divider',
      note: 'Connect hardware and update firmware to enable energy monitoring',
    },
  });
});

module.exports = router;
