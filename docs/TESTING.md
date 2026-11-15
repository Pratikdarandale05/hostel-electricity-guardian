# Hardware Test Procedure — Hostel Electricity Guardian

## Prerequisites

- ESP32 firmware uploaded successfully (`hostel_guardian.ino`)
- Arduino IDE Serial Monitor open at **115200 baud**
- All hardware wired per `docs/WIRING.md`
- Backend server **not required** for hardware-only tests

---

## Test 1 — Power-On & Boot

**Goal:** Confirm the ESP32 boots, serial output appears, LCD initialises.

**Steps:**
1. Connect ESP32 via USB
2. Open Serial Monitor (115200 baud)
3. Press the ESP32 **EN (reset)** button

**Expected:**
- Serial shows:
  ```
  === Hostel Electricity Guardian v1.0.0 ===
  [WiFi] Connecting to <SSID>...
  [LCD] Initialized
  ```
- LCD line 0: `Hostel Guardian`
- LCD line 1: `Starting...`

**Pass criteria:** Both serial lines appear and LCD shows startup text.

---

## Test 2 — LCD Display

**Goal:** Confirm LCD updates correctly after boot.

**Steps:**
1. After WiFi connects (or times out), observe LCD
2. If WiFi succeeds → LCD line 1 shows IP address
3. If WiFi fails → LCD line 1 shows `WiFi FAILED`

**Expected:**
```
+------------------+
| Hostel Guardian  |
| 10.173.18.232    |   ← (or "WiFi FAILED" if no WiFi)
+------------------+
```

**Troubleshooting LCD blank:**
- Adjust contrast potentiometer on the I2C backpack
- Verify 5V power and correct SDA/SCL wiring
- Check I2C address (try `0x3F` if `0x27` does not work)

---

## Test 3 — PIR Motion Sensor

**Goal:** Confirm PIR triggers are detected.

**Steps:**
1. Watch Serial Monitor
2. Wave your hand in front of the PIR sensor
3. Stop moving and wait 10–30s for the PIR to reset

**Expected Serial output:**
```
[SENSOR] Motion DETECTED
[EVENT] motion_start → HTTP 200   ← (if WiFi connected)
...
[SENSOR] Motion ENDED
[EVENT] motion_stop → HTTP 200
```

**Expected LCD (line 1):** `M:YES D:... ...cm` while motion is detected, `M:NO` when clear.

**Pass criteria:** Motion start/stop printed in Serial; LCD M: field updates.

---

## Test 4 — LDR Light Sensor

**Goal:** Confirm LDR dark/bright detection works.

**Steps:**
1. Observe Serial Monitor with normal room lighting
2. Cover the LDR completely with your hand (simulate dark)
3. Uncover it

**Expected:**
- Covered: LCD line 1 shows `D:DRK`
- Uncovered: LCD line 1 shows `D:BRT`

**Adjust threshold:** Turn the LDR module potentiometer clockwise to increase sensitivity (triggers dark sooner).

---

## Test 5 — HC-SR04 Ultrasonic Sensor

**Goal:** Confirm distance readings are plausible.

**Steps:**
1. Watch LCD line 1 for the distance field (`24cm`)
2. Place your hand 20 cm from the sensor
3. Move it to 50 cm and back

**Expected:** Distance reading changes proportionally. `---` means timeout (object out of range or wiring issue).

**Serial output (every 2s telemetry):**
```
[TELEMETRY] OK — response: ...
```

**Troubleshooting:**
- If always `---`: check TRIG → GPIO 5, ECHO → GPIO 18
- Verify 5V supply to HC-SR04
- If using 5V ECHO without a voltage divider, consider adding one (see WIRING.md)

---

## Test 6 — Relay & Auto Mode Logic

**Goal:** Confirm relay switches according to AUTO logic.

**Steps:**
1. Ensure mode is AUTO (default on boot)
2. **Scenario A — Bright room, any motion:** Cover LDR with hand: `D:BRT`
   - Relay should **stay OFF** regardless of motion
3. **Scenario B — Dark room, motion detected:**
   - Cover LDR (simulate dark: `D:DRK`)
   - Wave hand at PIR (`M:YES`)
   - **Relay turns ON** → LCD shows `LIGHT:ON`, relay click heard
4. **Scenario C — Dark room, motion stops (timeout):**
   - Stop moving → `M:NO`
   - Relay stays ON for **30 seconds**, then turns OFF

**Expected Serial:**
```
[RELAY] ON
[EVENT] relay_on → ...
...
[RELAY] OFF
[EVENT] relay_off → ...
```

---

## Test 7 — LED Status Indicators

**Goal:** Confirm LEDs match the documented states.

| Test action | Expected Green | Expected Red |
|-------------|---------------|-------------|
| WiFi connected, relay OFF | OFF | OFF |
| WiFi connected, relay ON | **ON** | OFF |
| WiFi disconnected | OFF | **ON** |

**Steps:**
1. With WiFi connected and relay OFF: both LEDs off ✓
2. Trigger relay ON (Test 6 Scenario B): green LED lights ✓
3. Disconnect hotspot / change password → red LED lights within 10s ✓

---

## Test 8 — Buzzer Patterns

**Goal:** Confirm buzzer sounds at correct events.

| Event | Expected pattern |
|-------|-----------------|
| WiFi connects on boot | 1 short beep (100ms) |
| Command received from backend | 2 short beeps (100ms each) |

**Steps:**
1. Reset ESP32 → listen for single beep when WiFi connects
2. Send a mode-change command from the web dashboard → listen for double beep

---

## Test 9 — Backend Telemetry (requires backend running)

**Goal:** Confirm ESP32 sends data to and receives commands from backend.

**Steps:**
1. Start backend: `cd backend && pnpm dev`
2. Reset ESP32
3. Watch Serial Monitor for:
   ```
   [TELEMETRY] OK — response: {"status":"ok","command":null}
   ```
4. Open `http://10.173.18.232:3000/api/status` in browser — should show latest sensor values

**Pass criteria:** Telemetry OK every 2s; browser shows live data.

---

## Test 10 — Command Round-Trip (requires backend + frontend)

**Goal:** Confirm mode change from dashboard reaches ESP32.

**Steps:**
1. Open web dashboard in browser
2. Click **MANUAL ON** button
3. Watch Serial Monitor:
   ```
   [CMD] id=1 type=SET_MODE payload=MANUAL_ON
   [ACK] id=1 status=acknowledged → HTTP 200
   [RELAY] ON
   ```
4. LCD line 0 should change to `MAN-ON  LIGHT:ON`
5. Click **AUTO** in dashboard → ESP32 reverts to sensor-driven logic

**Pass criteria:** Mode changes reflected on LCD and Serial within 2s (one telemetry cycle).

---

## Test 11 — Offline Resilience

**Goal:** Confirm AUTO logic works without WiFi.

**Steps:**
1. Disconnect hotspot
2. Wait for red LED to light (up to 10s)
3. Trigger PIR in a dark room
4. **Relay should still turn ON** — AUTO logic is local, not cloud-dependent

**Pass criteria:** Relay ON/OFF works with no WiFi. Serial shows `[TELEMETRY] Skipped — no WiFi`.

---

## Quick Reference — Pass/Fail Checklist

| # | Test | Pass ✓ |
|---|------|--------|
| 1 | Boot & Serial output | |
| 2 | LCD initialises correctly | |
| 3 | PIR motion detect/clear | |
| 4 | LDR dark/bright | |
| 5 | Ultrasonic distance reading | |
| 6 | Relay AUTO logic (all 3 scenarios) | |
| 7 | LED status indicators | |
| 8 | Buzzer patterns | |
| 9 | Telemetry to backend | |
| 10 | Command round-trip | |
| 11 | Offline resilience | |
