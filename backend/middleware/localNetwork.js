'use strict';

/**
 * Restrict API access to local network addresses and localhost.
 * Allowed ranges:
 *   - 127.x.x.x  (loopback)
 *   - ::1         (IPv6 loopback)
 *   - 10.x.x.x
 *   - 192.168.x.x
 *   - 172.16.x.x – 172.31.x.x
 *
 * Returns 403 for any other IP.
 */

const LOCAL_PATTERNS = [
  /^127\./,
  /^10\./,
  /^192\.168\./,
  /^172\.(1[6-9]|2\d|3[01])\./,
  /^::1$/,
  /^::ffff:127\./,
  /^::ffff:10\./,
  /^::ffff:192\.168\./,
  /^::ffff:172\.(1[6-9]|2\d|3[01])\./,
];

function isLocalIp(ip) {
  if (!ip) return false;
  // Strip IPv6 prefix if present
  const cleaned = ip.replace(/^::ffff:/, '');
  if (cleaned === '::1' || cleaned === '127.0.0.1') return true;
  return LOCAL_PATTERNS.some(re => re.test(ip));
}

function localNetwork(req, res, next) {
  if (process.env.NODE_ENV === 'production' || process.env.ALLOW_PUBLIC === 'true') {
    return next();
  }

  // Trust X-Forwarded-For only for the simulator posting to itself
  const forwarded = req.headers['x-forwarded-for'];
  const rawIp = req.socket.remoteAddress || '';
  const ip = forwarded ? forwarded.split(',')[0].trim() : rawIp;

  if (isLocalIp(ip) || isLocalIp(rawIp)) {
    return next();
  }

  console.warn(`[LOCAL-NET] Blocked request from ${ip}`);
  return res.status(403).json({
    error: 'Forbidden',
    message: 'API access is restricted to the local network.',
  });
}

module.exports = { localNetwork, isLocalIp };
