CREATE TABLE IF NOT EXISTS sensor_readings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
  pir_motion INTEGER,
  ldr_dark INTEGER,
  distance_cm REAL,
  relay_state INTEGER,
  mode TEXT,
  current_ma REAL,
  voltage_v REAL,
  esp32_ip TEXT,
  firmware_version TEXT,
  uptime_seconds INTEGER
);

CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
  event_type TEXT NOT NULL,
  description TEXT,
  details TEXT
);

CREATE TABLE IF NOT EXISTS commands (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  acknowledged_at DATETIME,
  command_type TEXT NOT NULL,
  payload TEXT,
  status TEXT DEFAULT 'pending',
  acknowledged_by TEXT
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
