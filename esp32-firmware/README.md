# ESP32 Firmware — Hostel Electricity Guardian

## Overview
This folder contains the Arduino C++ firmware for the ESP32 microcontroller that acts as the IoT brain of the Hostel Electricity Guardian system. It reads sensors, controls the relay (light), and communicates with the Node.js backend over WiFi.

---

## Required Libraries

Install each library in **Arduino IDE → Tools → Manage Libraries…**

| Library | Author | Install Name |
|---------|--------|--------------|
| ArduinoJson | Benoit Blanchon | `ArduinoJson` |
| LiquidCrystal I2C | Frank de Brabander | `LiquidCrystal I2C` |

The following are **built-in** to the ESP32 Arduino core and need no separate installation:

- `WiFi.h`
- `HTTPClient.h`
- `Wire.h`

---

## ESP32 Board Support Installation

1. Open Arduino IDE → **File → Preferences**
2. In **Additional Boards Manager URLs**, add:
   ```
   https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json
   ```
3. Go to **Tools → Board → Boards Manager…**
4. Search for `esp32` and install **esp32 by Espressif Systems** (version 2.x or 3.x)

---

## WiFi & Backend Configuration

1. Copy the example config file:
   ```
   esp32-firmware/wifi_config.h.example  →  esp32-firmware/wifi_config.h
   ```
2. Open `wifi_config.h` and fill in your credentials:
   ```cpp
   #define WIFI_SSID     "YourHotspotName"
   #define WIFI_PASSWORD "YourHotspotPassword"
   #define BACKEND_HOST  "10.173.18.232"   // ← your laptop's IP
   #define BACKEND_PORT  3000
   ```

> **⚠️ IMPORTANT:** Never commit `wifi_config.h` to Git. It is listed in `.gitignore`.

### Finding Your Laptop's IP Address

Open **Command Prompt** and run:
```
ipconfig
```
Look for the **IPv4 Address** under your active WiFi adapter (e.g. `10.173.18.232`).  
Update `BACKEND_HOST` in `wifi_config.h` whenever the IP changes (hotspot reassigns it on reconnect).

---

## Board & Upload Settings

| Setting | Value |
|---------|-------|
| Board | **ESP32 Dev Module** |
| Upload Speed | 921600 |
| CPU Frequency | 240MHz (WiFi/BT) |
| Flash Size | 4MB (32Mb) |
| Partition Scheme | Default 4MB with spiffs |
| Port | COMx (check Device Manager) |

**Steps:**
1. Open `esp32-firmware/hostel_guardian/hostel_guardian.ino` in Arduino IDE
2. Select the board and port above
3. Click **Upload** (→ arrow button)
4. Wait for "Hard resetting via RTS pin…" — done!

---

## Serial Monitor

Open **Tools → Serial Monitor**, set baud rate to **115200**.

You will see output like:
```
=== Hostel Electricity Guardian v1.0.0 ===
[WiFi] Connecting to MyHotspot..........
[WiFi] Connected! IP: 10.173.18.232
[LCD] Initialized
[SETUP] Boot complete
[SENSOR] Motion DETECTED
[RELAY] ON
[EVENT] relay_on → HTTP 200
[TELEMETRY] OK — response: {"status":"ok","command":null}
[CMD] id=5 type=SET_MODE payload=MANUAL_OFF
[ACK] id=5 status=acknowledged → HTTP 200
```

---

## LCD Display Layout

The 16×2 LCD shows real-time status:

```
+------------------+
| AUTO   LIGHT:ON  |   ← Line 0: Mode + relay state
| M:YES D:DRK 24cm |   ← Line 1: Motion / Light / Distance
+------------------+
```

| Field | Values |
|-------|--------|
| Mode | `AUTO`, `MAN-ON`, `MAN-OFF` |
| Relay | `LIGHT:ON` / `LIGHT:OFF` |
| M: | `YES` (motion) / `NO` |
| D: | `DRK` (dark) / `BRT` (bright) |
| Distance | numeric cm or `---` on timeout |

---

## LED Status Meanings

| Green LED | Red LED | Meaning |
|-----------|---------|---------|
| ON  | OFF | WiFi connected, relay (light) ON |
| OFF | OFF | WiFi connected, relay OFF |
| OFF | ON  | WiFi disconnected / connection failed |
| ON  | ON  | Error state |

---

## Buzzer Patterns

| Pattern | Meaning |
|---------|---------|
| 1 short beep (100ms) | WiFi connected successfully |
| 2 short beeps (100ms each) | Command received from backend |

---

## Automation Logic (AUTO mode)

```
isDark = false (bright room)   → relay OFF  (don't waste electricity)
isDark = true  + motion        → relay ON   (someone is in the dark room)
isDark = true  + no motion     → relay ON for 30 seconds, then OFF
```

Manual override via the web dashboard sets mode to `MANUAL_ON` or `MANUAL_OFF`, bypassing sensors until `AUTO` is restored.

---

## Troubleshooting

### WiFi fails to connect
- Check `WIFI_SSID` and `WIFI_PASSWORD` in `wifi_config.h` (case-sensitive)
- Ensure the laptop hotspot is active and broadcasting 2.4 GHz (ESP32 does not support 5 GHz)
- Try moving the ESP32 closer to the hotspot source
- Red LED will be ON when WiFi is disconnected; it retries every 10 seconds automatically

### Backend unreachable (HTTP errors in Serial Monitor)
- Run `ipconfig` on your laptop and verify `BACKEND_HOST` matches the WiFi adapter IP
- Ensure the backend server is running (`pnpm dev` or `node server.js` in the `backend/` folder)
- Check Windows Firewall — allow inbound TCP on port 3000
- Try `curl http://10.173.18.232:3000/api/health` from another device on the same network

### LCD blank / shows no text
- Check I2C wiring: SDA → GPIO 21, SCL → GPIO 22
- Verify LCD I2C address is `0x27` (some modules use `0x3F` — change `LCD_I2C_ADDR` in the `.ino`)
- Adjust LCD contrast with the potentiometer on the I2C backpack board
- Run an I2C scanner sketch to confirm the address

### Ultrasonic sensor returns `---`
- Check TRIG → GPIO 5 and ECHO → GPIO 18 connections
- Ensure 5V power supply to HC-SR04 (some modules work at 3.3V but 5V is more reliable)
- Object may be out of range — HC-SR04 max range is ~4m

### Relay not switching
- Confirm relay IN → GPIO 26 and relay is powered from 5V (not 3.3V)
- Firmware uses ACTIVE LOW (GPIO 26 LOW = relay coil energized)
- If relay has inverted polarity, change `#define RELAY_ACTIVE_LOW false` in the `.ino`

---

## File Structure

```
esp32-firmware/
├── hostel_guardian/
│   └── hostel_guardian.ino   ← Main firmware (open this in Arduino IDE)
├── wifi_config.h             ← Your private credentials (do NOT commit)
├── wifi_config.h.example     ← Template to copy from
└── README.md                 ← This file
```
