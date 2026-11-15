/*
 * ============================================================
 *  Hostel Electricity Guardian — ESP32 Firmware
 *  Version : 1.0.0
 *  Author  : IoT Team
 * ============================================================
 *
 *  Hardware
 *  --------
 *  PIR sensor      → GPIO 27  (INPUT)
 *  HC-SR04 TRIG    → GPIO 5   (OUTPUT)
 *  HC-SR04 ECHO    → GPIO 18  (INPUT)
 *  LDR digital out → GPIO 34  (INPUT, HIGH=DARK)
 *  Relay IN        → GPIO 26  (OUTPUT, ACTIVE LOW: LOW=ON)
 *  Red  LED        → GPIO 19  (OUTPUT)
 *  Green LED       → GPIO 25  (OUTPUT)
 *  Buzzer          → GPIO 23  (OUTPUT)
 *  LCD SDA         → GPIO 21
 *  LCD SCL         → GPIO 22
 * ============================================================
 */

// ============================================================
// INCLUDES
// ============================================================
#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>
#include <LiquidCrystal_I2C.h>
#include <Wire.h>
#include "wifi_config.h"

// ============================================================
// FIRMWARE META
// ============================================================
#define FIRMWARE_VERSION "1.0.0"

// ============================================================
// PIN DEFINITIONS
// ============================================================
#define PIN_PIR        27
#define PIN_TRIG        5
#define PIN_ECHO       18
#define PIN_LDR        34
#define PIN_RELAY      26
#define PIN_LED_RED    19
#define PIN_LED_GREEN  25
#define PIN_BUZZER     23

// ============================================================
// LDR LOGIC
// ============================================================
#define LDR_DARK   HIGH
#define LDR_BRIGHT LOW

// ============================================================
// RELAY POLARITY (ACTIVE_LOW = true means LOW = ON)
// ============================================================
#define RELAY_ACTIVE_LOW true

// ============================================================
// LCD
// ============================================================
#define LCD_I2C_ADDR 0x27
#define LCD_COLS     16
#define LCD_ROWS      2

// ============================================================
// TIMING (milliseconds)
// ============================================================
#define TELEMETRY_INTERVAL_MS      2000
#define MOTION_TIMEOUT_MS         30000
#define WIFI_RECONNECT_INTERVAL_MS 10000
#define COMMAND_POLL_INTERVAL_MS   2000   // piggyback on telemetry response

// ============================================================
// GLOBAL STATE
// ============================================================
enum Mode { AUTO, MANUAL_ON, MANUAL_OFF };
Mode currentMode = AUTO;

bool  relayOn        = false;
bool  lastMotion     = false;
bool  prevMotion     = false;    // used for edge-detect event posting
bool  isDark         = false;
bool  prevRelayOn    = false;    // used for edge-detect event posting
float distance       = -1.0f;

unsigned long lastMotionTime    = 0;
unsigned long lastTelemetryTime = 0;
unsigned long lastWifiCheck     = 0;
unsigned long bootTime          = 0;

bool   wifiConnected   = false;
int    pendingCommandId = -1;
String esp32Ip         = "";

// ============================================================
// LCD OBJECT
// ============================================================
LiquidCrystal_I2C lcd(LCD_I2C_ADDR, LCD_COLS, LCD_ROWS);

// ============================================================
// FORWARD DECLARATIONS
// ============================================================
void  connectWiFi();
void  checkWiFiConnection();
void  readSensors();
float readUltrasonic();
void  runAutomationLogic();
void  setRelay(bool on);
void  sendTelemetry();
void  processCommand(int id, String type, String payload);
void  acknowledgeCommand(int id, String status, String reason = "");
void  postEvent(String type, String description);
void  updateLCD();
void  updateStatusLEDs();
String modeString();
void  beep(int times, int durationMs);

// ============================================================
// SETUP
// ============================================================
void setup() {
  Serial.begin(115200);
  Serial.println("\n=== Hostel Electricity Guardian v" FIRMWARE_VERSION " ===");

  // --- Pin modes ---
  pinMode(PIN_PIR,       INPUT);
  pinMode(PIN_TRIG,      OUTPUT);
  pinMode(PIN_ECHO,      INPUT);
  pinMode(PIN_LDR,       INPUT);
  pinMode(PIN_RELAY,     OUTPUT);
  pinMode(PIN_LED_RED,   OUTPUT);
  pinMode(PIN_LED_GREEN, OUTPUT);
  pinMode(PIN_BUZZER,    OUTPUT);

  // --- Safe initial states ---
  // Relay OFF  (ACTIVE LOW → HIGH = OFF)
#if RELAY_ACTIVE_LOW
  digitalWrite(PIN_RELAY, HIGH);
#else
  digitalWrite(PIN_RELAY, LOW);
#endif
  digitalWrite(PIN_LED_RED,   LOW);
  digitalWrite(PIN_LED_GREEN, LOW);
  digitalWrite(PIN_BUZZER,    LOW);
  digitalWrite(PIN_TRIG,      LOW);

  // --- I2C + LCD ---
  Wire.begin(21, 22);
  lcd.init();
  lcd.backlight();
  lcd.setCursor(0, 0);
  lcd.print("Hostel Guardian ");
  lcd.setCursor(0, 1);
  lcd.print("Starting...     ");
  Serial.println("[LCD] Initialized");

  // --- WiFi ---
  connectWiFi();

  bootTime = millis();

  // Update LCD with IP
  lcd.setCursor(0, 0);
  lcd.print("Hostel Guardian ");
  lcd.setCursor(0, 1);
  if (wifiConnected) {
    String ipDisp = esp32Ip;
    while (ipDisp.length() < 16) ipDisp += ' ';
    lcd.print(ipDisp.substring(0, 16));
  } else {
    lcd.print("WiFi FAILED     ");
  }

  Serial.println("[SETUP] Boot complete");
}

// ============================================================
// MAIN LOOP
// ============================================================
void loop() {
  // 1. Keep WiFi alive
  checkWiFiConnection();

  // 2. Read all sensors
  readSensors();

  // 3. Automation logic
  runAutomationLogic();

  // 4. Send telemetry on interval
  if (millis() - lastTelemetryTime >= TELEMETRY_INTERVAL_MS) {
    sendTelemetry();
  }

  // 5. Update display
  updateLCD();

  // 6. Update status LEDs
  updateStatusLEDs();
}

// ============================================================
// connectWiFi — blocking, used only during setup
// ============================================================
void connectWiFi() {
  Serial.print("[WiFi] Connecting to ");
  Serial.print(WIFI_SSID);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  unsigned long start = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - start < 20000) {
    delay(500);
    Serial.print('.');
  }
  Serial.println();

  if (WiFi.status() == WL_CONNECTED) {
    wifiConnected = true;
    esp32Ip       = WiFi.localIP().toString();
    Serial.print("[WiFi] Connected! IP: ");
    Serial.println(esp32Ip);
    digitalWrite(PIN_LED_GREEN, HIGH);
    digitalWrite(PIN_LED_RED,   LOW);
    beep(1, 100);
    postEvent("wifi_connected", "ESP32 connected to WiFi. IP: " + esp32Ip);
  } else {
    wifiConnected = false;
    Serial.println("[WiFi] Connection FAILED");
    digitalWrite(PIN_LED_RED,   HIGH);
    digitalWrite(PIN_LED_GREEN, LOW);
    lcd.setCursor(0, 1);
    lcd.print("WiFi FAILED     ");
  }
}

// ============================================================
// checkWiFiConnection — non-blocking reconnect every 10s
// ============================================================
void checkWiFiConnection() {
  if (millis() - lastWifiCheck < WIFI_RECONNECT_INTERVAL_MS) return;
  lastWifiCheck = millis();

  if (WiFi.status() != WL_CONNECTED) {
    if (wifiConnected) {
      // Was connected — just lost it
      wifiConnected = false;
      Serial.println("[WiFi] Lost connection — attempting reconnect...");
    }
    WiFi.disconnect();
    WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  } else {
    if (!wifiConnected) {
      wifiConnected = true;
      esp32Ip       = WiFi.localIP().toString();
      Serial.print("[WiFi] Reconnected! IP: ");
      Serial.println(esp32Ip);
      beep(1, 100);
      postEvent("wifi_connected", "ESP32 reconnected to WiFi. IP: " + esp32Ip);
    }
  }
}

// ============================================================
// readSensors
// ============================================================
void readSensors() {
  prevMotion  = lastMotion;
  prevRelayOn = relayOn;

  lastMotion = (digitalRead(PIN_PIR) == HIGH);
  isDark     = (digitalRead(PIN_LDR) == LDR_DARK);
  distance   = readUltrasonic();

  // Edge-detect motion events
  if (lastMotion && !prevMotion) {
    Serial.println("[SENSOR] Motion DETECTED");
    postEvent("motion_start", "PIR motion detected");
  } else if (!lastMotion && prevMotion) {
    Serial.println("[SENSOR] Motion ENDED");
    postEvent("motion_stop", "PIR motion ended");
  }
}

// ============================================================
// readUltrasonic — returns distance in cm, -1 on timeout
// ============================================================
float readUltrasonic() {
  // Trigger pulse
  digitalWrite(PIN_TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(PIN_TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(PIN_TRIG, LOW);

  // Measure echo
  long duration = pulseIn(PIN_ECHO, HIGH, 30000); // 30ms timeout
  if (duration == 0) {
    return -1.0f; // timeout
  }
  return duration * 0.034f / 2.0f;
}

// ============================================================
// runAutomationLogic
// ============================================================
void runAutomationLogic() {
  switch (currentMode) {
    case AUTO:
      if (!isDark) {
        // Bright → light OFF
        setRelay(false);
      } else if (isDark && lastMotion) {
        // Dark + motion → light ON, refresh timeout
        setRelay(true);
        lastMotionTime = millis();
      } else if (isDark && !lastMotion) {
        if (relayOn && (millis() - lastMotionTime < MOTION_TIMEOUT_MS)) {
          // Keep light ON during 30s timeout
          setRelay(true);
        } else {
          // Timeout expired → light OFF
          setRelay(false);
        }
      }
      break;

    case MANUAL_ON:
      setRelay(true);
      break;

    case MANUAL_OFF:
      setRelay(false);
      break;
  }
}

// ============================================================
// setRelay
// ============================================================
void setRelay(bool on) {
  bool wasOn = relayOn;

  if (on) {
#if RELAY_ACTIVE_LOW
    digitalWrite(PIN_RELAY, LOW);
#else
    digitalWrite(PIN_RELAY, HIGH);
#endif
    relayOn = true;
  } else {
#if RELAY_ACTIVE_LOW
    digitalWrite(PIN_RELAY, HIGH);
#else
    digitalWrite(PIN_RELAY, LOW);
#endif
    relayOn = false;
  }

  // Post event on state change
  if (relayOn != wasOn) {
    if (relayOn) {
      Serial.println("[RELAY] ON");
      postEvent("relay_on", "Relay turned ON (light on). Mode: " + modeString());
    } else {
      Serial.println("[RELAY] OFF");
      postEvent("relay_off", "Relay turned OFF (light off). Mode: " + modeString());
    }
  }
}

// ============================================================
// sendTelemetry
// ============================================================
void sendTelemetry() {
  lastTelemetryTime = millis();

  if (!wifiConnected) {
    Serial.println("[TELEMETRY] Skipped — no WiFi");
    return;
  }

  // Build JSON
  StaticJsonDocument<512> doc;
  doc["pir_motion"]        = lastMotion ? 1 : 0;
  doc["ldr_dark"]          = isDark     ? 1 : 0;
  doc["distance_cm"]       = (distance < 0) ? (float)NULL : distance;
  doc["relay_state"]       = relayOn    ? 1 : 0;
  doc["mode"]              = modeString();
  doc["current_ma"]        = (float)NULL;
  doc["voltage_v"]         = (float)NULL;
  doc["firmware_version"]  = FIRMWARE_VERSION;
  doc["esp32_ip"]          = esp32Ip;
  doc["uptime_seconds"]    = (unsigned long)((millis() - bootTime) / 1000UL);

  // Set nulls explicitly
  if (distance < 0)  doc["distance_cm"] = serialized("null");
  doc["current_ma"]  = serialized("null");
  doc["voltage_v"]   = serialized("null");

  String payload;
  serializeJson(doc, payload);

  // POST
  String url = String("http://") + BACKEND_HOST + ":" + BACKEND_PORT + "/api/esp32/telemetry";

  HTTPClient http;
  http.begin(url);
  http.addHeader("Content-Type", "application/json");
  http.setTimeout(5000);

  int httpCode = http.POST(payload);

  if (httpCode == 200) {
    String response = http.getString();
    Serial.print("[TELEMETRY] OK — response: ");
    Serial.println(response);

    // Parse response for piggy-backed command
    StaticJsonDocument<512> respDoc;
    DeserializationError err = deserializeJson(respDoc, response);
    if (!err && respDoc.containsKey("command")) {
      JsonObject cmd = respDoc["command"];
      int    cmdId      = cmd["id"]      | -1;
      String cmdType    = cmd["type"]    | "";
      String cmdPayload = cmd["payload"] | "";
      if (cmdId >= 0 && cmdType.length() > 0) {
        processCommand(cmdId, cmdType, cmdPayload);
      }
    }
  } else if (httpCode < 0) {
    Serial.print("[TELEMETRY] HTTP error: ");
    Serial.println(http.errorToString(httpCode));
  } else {
    Serial.print("[TELEMETRY] Server returned HTTP ");
    Serial.println(httpCode);
  }

  http.end();
}

// ============================================================
// processCommand
// ============================================================
void processCommand(int id, String type, String payload) {
  pendingCommandId = id;
  Serial.print("[CMD] id=");
  Serial.print(id);
  Serial.print(" type=");
  Serial.print(type);
  Serial.print(" payload=");
  Serial.println(payload);

  String target = "";
  if (type == "SET_MODE") {
    target = payload;
  } else if (type == "AUTO" || type == "MANUAL_ON" || type == "MANUAL_OFF") {
    target = type;
  }

  if (target == "AUTO") {
    currentMode = AUTO;
    Serial.println("[CMD] Mode → AUTO");
    acknowledgeCommand(id, "acknowledged");
    beep(2, 100);
  } else if (target == "MANUAL_ON") {
    currentMode = MANUAL_ON;
    Serial.println("[CMD] Mode → MANUAL_ON");
    acknowledgeCommand(id, "acknowledged");
    beep(2, 100);
  } else if (target == "MANUAL_OFF") {
    currentMode = MANUAL_OFF;
    Serial.println("[CMD] Mode → MANUAL_OFF");
    acknowledgeCommand(id, "acknowledged");
    beep(2, 100);
  } else {
    Serial.print("[CMD] Unknown command or payload: ");
    Serial.println(type + " / " + payload);
    acknowledgeCommand(id, "rejected", "unknown_command");
  }
}

// ============================================================
// acknowledgeCommand
// ============================================================
void acknowledgeCommand(int id, String status, String reason) {
  if (!wifiConnected) return;

  String url = String("http://") + BACKEND_HOST + ":" + BACKEND_PORT + "/api/esp32/ack";

  StaticJsonDocument<256> doc;
  doc["command_id"] = id;
  doc["status"]     = status;
  if (reason.length() > 0) {
    doc["reason"] = reason;
  }

  String payload;
  serializeJson(doc, payload);

  HTTPClient http;
  http.begin(url);
  http.addHeader("Content-Type", "application/json");
  http.setTimeout(5000);

  int httpCode = http.POST(payload);
  Serial.print("[ACK] id=");
  Serial.print(id);
  Serial.print(" status=");
  Serial.print(status);
  Serial.print(" → HTTP ");
  Serial.println(httpCode);

  http.end();
}

// ============================================================
// postEvent
// ============================================================
void postEvent(String type, String description) {
  if (!wifiConnected) return;

  String url = String("http://") + BACKEND_HOST + ":" + BACKEND_PORT + "/api/esp32/events";

  StaticJsonDocument<256> doc;
  doc["event_type"]  = type;
  doc["description"] = description;

  String payload;
  serializeJson(doc, payload);

  HTTPClient http;
  http.begin(url);
  http.addHeader("Content-Type", "application/json");
  http.setTimeout(5000);

  int httpCode = http.POST(payload);
  Serial.print("[EVENT] ");
  Serial.print(type);
  Serial.print(" → HTTP ");
  Serial.println(httpCode);

  http.end();
}

// ============================================================
// updateLCD
// ============================================================
void updateLCD() {
  // Line 0: Mode + relay state  (max 16 chars)
  // e.g. "AUTO  LIGHT:ON  " or "MAN-OFF LIGHT:OFF"
  String modeDisp;
  switch (currentMode) {
    case AUTO:       modeDisp = "AUTO   "; break;
    case MANUAL_ON:  modeDisp = "MAN-ON "; break;
    case MANUAL_OFF: modeDisp = "MAN-OFF"; break;
  }
  String relayDisp = relayOn ? " LIGHT:ON" : "LIGHT:OFF";
  String line0 = modeDisp + relayDisp;
  while (line0.length() < 16) line0 += ' ';
  lcd.setCursor(0, 0);
  lcd.print(line0.substring(0, 16));

  // Line 1: "M:YES D:DRK 24cm"
  String motionStr = lastMotion ? "YES" : "NO ";
  String darkStr   = isDark     ? "DRK" : "BRT";
  String distStr;
  if (distance < 0) {
    distStr = "---";
  } else {
    distStr = String((int)distance);
  }
  String line1 = "M:" + motionStr + " D:" + darkStr + " " + distStr + "cm";
  while (line1.length() < 16) line1 += ' ';
  lcd.setCursor(0, 1);
  lcd.print(line1.substring(0, 16));
}

// ============================================================
// updateStatusLEDs
// ============================================================
void updateStatusLEDs() {
  // Green: WiFi connected AND relay ON
  if (wifiConnected && relayOn) {
    digitalWrite(PIN_LED_GREEN, HIGH);
  } else {
    digitalWrite(PIN_LED_GREEN, LOW);
  }

  // Red: WiFi disconnected OR error
  if (!wifiConnected) {
    digitalWrite(PIN_LED_RED, HIGH);
  } else {
    digitalWrite(PIN_LED_RED, LOW);
  }
}

// ============================================================
// modeString
// ============================================================
String modeString() {
  switch (currentMode) {
    case AUTO:       return "AUTO";
    case MANUAL_ON:  return "MANUAL_ON";
    case MANUAL_OFF: return "MANUAL_OFF";
    default:         return "AUTO";
  }
}

// ============================================================
// beep  (uses delay — only called outside main timing loop)
// ============================================================
void beep(int times, int durationMs) {
  for (int i = 0; i < times; i++) {
    digitalWrite(PIN_BUZZER, HIGH);
    delay(durationMs);
    digitalWrite(PIN_BUZZER, LOW);
    delay(durationMs);
  }
}
