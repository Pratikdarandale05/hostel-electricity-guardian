# Hostel Electricity Guardian ⚡🛡️

> **Full-Stack IoT Automated Hostel Room Lighting & Monitoring System**  
> Built with **React + Vite + Tailwind CSS** (Frontend), **Node.js + Express + WebSocket + SQLite** (Backend), and **ESP32 Arduino C++** (Firmware).

---

## 🏗️ System Architecture

```
┌──────────────────────────┐         HTTP Telemetry (every 2s)          ┌──────────────────────────────────────┐
│       ESP32 DevKit       ├───────────────────────────────────────────►│            Node.js Backend           │
│  • PIR Motion (GPIO 27)  │                                            │  • Express HTTP (Port 3000)          │
│  • LDR Sensor (GPIO 34)  │◄───────────────────────────────────────────┤  • WebSocket Server                  │
│  • Sonar HC-SR04 (5/18)  │       Command Delivery & ACK (/ack)        │  • Built-in SQLite Storage           │
│  • Relay IN (GPIO 26)    │                                            │  • Device Heartbeat & Offline Guard  │
│  • LCD I2C 16x2 (21/22)  │                                            └──────────────────┬───────────────────┘
└──────────────────────────┘                                                               │
                                                                                           │ WebSocket Live Stream &
                                                                                           │ REST Control API
                                                                                           ▼
                                                                        ┌──────────────────────────────────────┐
                                                                        │           React Frontend UI          │
                                                                        │  • Industrial Dark IoT Dashboard     │
                                                                        │  • 7 Dedicated Modules               │
                                                                        │  • Safe Relay Controls & PIN Gate    │
                                                                        └──────────────────────────────────────┘
```

---

## ⚙️ Hardware Pin Mapping (ESP32 DevKit)

| Component | ESP32 GPIO | Direction | Logic / Description |
|---|---|---|---|
| **PIR Motion Sensor** | **GPIO 27** | INPUT | `HIGH` = Motion Detected, `LOW` = Clear |
| **HC-SR04 TRIG** | **GPIO 5** | OUTPUT | 10 µs trigger pulse |
| **HC-SR04 ECHO** | **GPIO 18** | INPUT | 5V to 3.3V divider (1kΩ / 2kΩ recommended) |
| **LDR Digital Output** | **GPIO 34** | INPUT | `HIGH` = DARK, `LOW` = BRIGHT |
| **Relay Coil IN** | **GPIO 26** | OUTPUT | **ACTIVE LOW** (`LOW` = Light ON, `HIGH` = Light OFF) |
| **Red Status LED** | **GPIO 19** | OUTPUT | `HIGH` = Offline / Error State |
| **Green Status LED** | **GPIO 25** | OUTPUT | `HIGH` = WiFi Connected & Light ON |
| **Piezo Buzzer** | **GPIO 23** | OUTPUT | Audio ACK patterns (1 beep: WiFi, 2 beeps: Command) |
| **LCD 16x2 SDA** | **GPIO 21** | I2C Data | Address `0x27` (configurable) |
| **LCD 16x2 SCL** | **GPIO 22** | I2C Clock | Address `0x27` (configurable) |

---

## 🚀 Quick Start on Windows

### 1. Prerequisites
- **Node.js** v18+ (tested on Node v24.21.0)
- **pnpm** or **npm**
- **Arduino IDE** (for flashing ESP32)

---

### 2. Run in SIMULATION Mode (No ESP32 Hardware Needed)
You can test the entire dashboard and backend locally with the built-in virtual ESP32 simulator:

In PowerShell:
```powershell
cd "c:\Users\prati\OneDrive\Desktop\Hostel Electricity Guardian\backend"
$env:SIMULATE="true"; node server.js
```

Then open your browser at:
👉 **`http://localhost:3000`**

The dashboard will open showing **SIMULATION MODE** with realistic live PIR motion, LDR light changes, ultrasonic distance variations, and working manual relay overrides.

---

### 3. Run in PRODUCTION Mode (Real Hardware)

#### Step A — Start the Backend Server
```powershell
cd "c:\Users\prati\OneDrive\Desktop\Hostel Electricity Guardian\backend"
node server.js
```
The backend listens on `0.0.0.0:3000` (accessible from your laptop at `http://localhost:3000` and across the mobile hotspot at `http://10.173.18.232:3000`).

#### Step B — (Optional) Run Vite Dev Server for Frontend
If modifying frontend code:
```powershell
cd "c:\Users\prati\OneDrive\Desktop\Hostel Electricity Guardian\frontend"
pnpm run dev
```
Open **`http://localhost:5173`**.

---

## 📡 ESP32 Firmware Setup & Flashing

1. Navigate to: `esp32-firmware/`
2. Open `wifi_config.h.example`, and copy it to `wifi_config.h`:
   ```powershell
   Copy-Item "esp32-firmware\wifi_config.h.example" "esp32-firmware\wifi_config.h"
   ```
3. Open `wifi_config.h` and enter your Mobile Hotspot credentials and laptop IP:
   ```c
   #define WIFI_SSID "YOUR_HOTSPOT_NAME"
   #define WIFI_PASSWORD "YOUR_HOTSPOT_PASSWORD"
   #define BACKEND_HOST "10.173.18.232"
   #define BACKEND_PORT 3000
   ```
4. Open `esp32-firmware/hostel_guardian/hostel_guardian.ino` in Arduino IDE.
5. In Arduino IDE **Library Manager** (`Ctrl+Shift+I`), install:
   - **ArduinoJson** by Benoit Blanchon (version 6.x or 7.x)
   - **LiquidCrystal I2C** by Frank de Brabander
6. Select Board: **ESP32 Dev Module**, select your COM port, and click **Upload**.

---

## 📱 Handling Hotspot IP Changes

When you reconnect your laptop to a mobile hotspot, Windows DHCP may assign a new IPv4 address:

1. Open PowerShell and run:
   ```powershell
   ipconfig
   ```
2. Note your **Wireless LAN adapter Wi-Fi** IPv4 Address (e.g. `10.173.X.X` or `192.168.X.X`).
3. Update `BACKEND_HOST` in `esp32-firmware/wifi_config.h`.
4. Re-upload or restart the ESP32.

---

## 🔒 Security & Safe Relay Control

- **Local Network Boundary:** Express middleware restricts incoming API requests to private RFC 1918 subnets (`10.x`, `192.168.x`, `172.16-31.x`) and loopback.
- **Fail-Safe Offline Autonomy:** If Wi-Fi drops, the ESP32 continues running its autonomous lighting timers using local sensors; it does not freeze or depend on the browser.
- **Relay Interlock PIN:** Configurable PIN in Settings prevents accidental or unauthorized manual light switching.
- **True Acknowledgment:** The frontend marks a relay command as confirmed **only** after receiving the round-trip acknowledgement packet from the ESP32 hardware.

---

## 📂 Project Structure

```
hostel-electricity-guardian/
├── backend/
│   ├── database/
│   │   ├── db.js             # Node:sqlite database connection
│   │   └── schema.sql        # Tables: sensors, events, commands, settings
│   ├── middleware/
│   │   ├── localNetwork.js   # Local network firewall check
│   │   └── validation.js     # Telemetry & control schema validation
│   ├── routes/
│   │   ├── health.js         # GET /api/health
│   │   ├── status.js         # GET /api/status
│   │   ├── sensors.js        # GET /api/sensors
│   │   ├── history.js        # GET /api/history
│   │   ├── energy.js         # GET /api/energy (ACS712 unavailable notice)
│   │   ├── settings.js       # GET/POST /api/settings
│   │   ├── control.js        # POST /api/control (queues command)
│   │   └── esp32.js          # POST telemetry, events, ack
│   ├── services/
│   │   ├── commandQueue.js   # In-memory & SQLite command lifecycle
│   │   ├── heartbeatMonitor.js # 15s offline detection
│   │   └── simulator.js      # Virtual ESP32 simulator
│   ├── websocket/
│   │   └── wsServer.js       # Broadcasts live state & ACKs
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/       # Layout, Sidebar, Toast
│   │   ├── contexts/         # DeviceContext.jsx (WS stream & REST)
│   │   ├── pages/
│   │   │   ├── Overview.jsx          # 9 primary status cards
│   │   │   ├── LiveMonitoring.jsx    # Live gauges & telemetry stream
│   │   │   ├── LightControl.jsx      # AUTO / MANUAL ON / MANUAL OFF
│   │   │   ├── EnergyMonitoring.jsx  # ACS712 & ZMPT101B roadmap
│   │   │   ├── EventHistory.jsx      # Filterable SQLite audit trail
│   │   │   ├── DeviceStatus.jsx      # Node health & GPIO mapping
│   │   │   └── Settings.jsx          # PIN & timeout settings
│   │   ├── App.jsx
│   │   ├── config.js
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── esp32-firmware/
│   ├── hostel_guardian/
│   │   └── hostel_guardian.ino  # Full Arduino C++ firmware
│   ├── wifi_config.h            # Private credentials
│   ├── wifi_config.h.example    # Credentials template
│   └── README.md
├── docs/
│   ├── WIRING.md             # Complete wiring diagrams & pin tables
│   └── TESTING.md            # 11-step hardware test procedure
├── .env.example
└── README.md
```
