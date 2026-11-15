'use strict';

const VALID_MODES = ['AUTO', 'MANUAL_ON', 'MANUAL_OFF'];

/**
 * Validate ESP32 telemetry payload.
 * Returns { valid: true } or { valid: false, errors: [...] }
 */
function validateTelemetry(body) {
  const errors = [];

  if (body.pir_motion !== undefined && body.pir_motion !== null && ![0, 1].includes(Number(body.pir_motion))) {
    errors.push('pir_motion must be 0 or 1');
  }
  if (body.ldr_dark !== undefined && body.ldr_dark !== null && ![0, 1].includes(Number(body.ldr_dark))) {
    errors.push('ldr_dark must be 0 or 1');
  }
  if (body.relay_state !== undefined && body.relay_state !== null && ![0, 1].includes(Number(body.relay_state))) {
    errors.push('relay_state must be 0 or 1');
  }
  if (body.distance_cm !== undefined && body.distance_cm !== null) {
    const d = Number(body.distance_cm);
    if (isNaN(d) || d < 0 || d > 1000) {
      errors.push('distance_cm must be a number between 0 and 1000');
    }
  }
  if (body.mode !== undefined && body.mode !== null && !VALID_MODES.includes(body.mode)) {
    errors.push(`mode must be one of: ${VALID_MODES.join(', ')}`);
  }
  if (body.current_ma !== undefined && body.current_ma !== null) {
    const c = Number(body.current_ma);
    if (isNaN(c) || c < 0) errors.push('current_ma must be a non-negative number');
  }
  if (body.voltage_v !== undefined && body.voltage_v !== null) {
    const v = Number(body.voltage_v);
    if (isNaN(v) || v < 0) errors.push('voltage_v must be a non-negative number');
  }

  return errors.length ? { valid: false, errors } : { valid: true };
}

/**
 * Express middleware: validates telemetry body and rejects with 400 if invalid.
 */
function telemetryValidator(req, res, next) {
  const result = validateTelemetry(req.body);
  if (!result.valid) {
    return res.status(400).json({ error: 'Invalid telemetry data', details: result.errors });
  }
  next();
}

/**
 * Validate control command body.
 */
function validateControlCommand(body) {
  const errors = [];
  if (!body.mode) {
    errors.push('mode is required');
  } else if (!VALID_MODES.includes(body.mode)) {
    errors.push(`mode must be one of: ${VALID_MODES.join(', ')}`);
  }
  return errors.length ? { valid: false, errors } : { valid: true };
}

/**
 * Express middleware: validates control command body.
 */
function controlValidator(req, res, next) {
  const result = validateControlCommand(req.body);
  if (!result.valid) {
    return res.status(400).json({ error: 'Invalid control command', details: result.errors });
  }
  next();
}

module.exports = { telemetryValidator, controlValidator, validateTelemetry, validateControlCommand };
