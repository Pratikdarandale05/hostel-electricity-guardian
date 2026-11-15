// Configuration for API and WebSocket
const protocol = window.location.protocol === 'https:' ? 'https:' : 'http:';
const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
const hostname = window.location.hostname || 'localhost';

// Backend port is 3000
const backendPort = '3000';

export const API_BASE = `${protocol}//${hostname}:${backendPort}/api`;
export const WS_URL = `${wsProtocol}//${hostname}:${backendPort}`;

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
