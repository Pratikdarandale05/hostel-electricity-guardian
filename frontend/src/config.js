// Configuration for API and WebSocket
const isLocal =
  window.location.hostname === 'localhost' ||
  window.location.hostname === '127.0.0.1';

const DEFAULT_PROD_HTTP = 'https://hostel-guardian-backend.onrender.com';
const DEFAULT_PROD_WS = 'wss://hostel-guardian-backend.onrender.com';

export const API_BASE =
  import.meta.env.VITE_API_BASE ||
  (isLocal ? 'http://localhost:3000/api' : `${DEFAULT_PROD_HTTP}/api`);

export const WS_URL =
  import.meta.env.VITE_WS_URL ||
  (isLocal ? 'ws://localhost:3000' : DEFAULT_PROD_WS);

export const CONFIG = {
  REFRESH_INTERVAL: 2000,
  HEARTBEAT_TIMEOUT_MS: 15000,
  PIR_PINS: {
    PIR: 'GPIO 27',
    TRIG: 'GPIO 5',
    ECHO: 'GPIO 18',
    LDR: 'GPIO 34',
    RELAY: 'GPIO 26',
    RED_LED: 'GPIO 19',
    GREEN_LED: 'GPIO 25',
    BUZZER: 'GPIO 23',
    LCD_SDA: 'GPIO 21',
    LCD_SCL: 'GPIO 22'
  }
};
