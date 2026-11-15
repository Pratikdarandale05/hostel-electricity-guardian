# Wiring Diagram — Hostel Electricity Guardian

## ESP32 Pin Summary

| Component | ESP32 GPIO | Direction | Notes |
|-----------|-----------|-----------|-------|
| PIR Sensor (OUT) | GPIO 27 | INPUT | HIGH = motion detected |
| HC-SR04 TRIG | GPIO 5 | OUTPUT | 10µs pulse to trigger |
| HC-SR04 ECHO | GPIO 18 | INPUT | Pulse width ∝ distance |
| LDR (digital out) | GPIO 34 | INPUT | HIGH = dark, LOW = bright |
| Relay IN | GPIO 26 | OUTPUT | ACTIVE LOW: LOW = relay ON |
| Red LED (anode) | GPIO 19 | OUTPUT | 220Ω resistor to GND |
| Green LED (anode) | GPIO 25 | OUTPUT | 220Ω resistor to GND |
| Buzzer (+) | GPIO 23 | OUTPUT | Passive/active buzzer |
| LCD SDA | GPIO 21 | I2C | 4.7kΩ pull-up to 3.3V |
| LCD SCL | GPIO 22 | I2C | 4.7kΩ pull-up to 3.3V |

---

## ASCII Wiring Diagram

```
                        ┌─────────────────────────────┐
                        │          ESP32 Dev            │
                        │                               │
  PIR Sensor            │   GPIO27 ──────────── OUT    │
  ┌──────────┐          │                               │
  │  VCC─────┼── 5V     │   GPIO5  ──────────── TRIG   │──► HC-SR04 TRIG
  │  GND─────┼── GND    │   GPIO18 ──────────── ECHO   │◄── HC-SR04 ECHO
  │  OUT─────┼──────────►  GPIO27                       │
  └──────────┘          │                               │
                        │   GPIO34 ──────────── LDR DO │◄── LDR Module OUT
  Relay Module          │                               │
  ┌──────────┐          │   GPIO26 ──────────── IN     │──► Relay IN
  │  VCC─────┼── 5V     │                               │
  │  GND─────┼── GND    │   GPIO19 ──[220Ω]──── Red+  │──► Red LED (─► GND)
  │  IN ─────┼──────────►  GPIO26                       │
  └──────────┘          │   GPIO25 ──[220Ω]──── Grn+  │──► Green LED (─► GND)
                        │                               │
  LCD 16x2 (I2C)        │   GPIO23 ─────────────────── │──► Buzzer (+)
  ┌──────────┐          │                               │
  │  VCC─────┼── 5V     │   GPIO21 (SDA)                │──► LCD SDA
  │  GND─────┼── GND    │   GPIO22 (SCL)                │──► LCD SCL
  │  SDA─────┼──────────►  GPIO21                       │
  │  SCL─────┼──────────►  GPIO22                       │   3.3V ── VCC
  └──────────┘          │                               │   GND  ── GND
                        └─────────────────────────────┘
```

---

## Power Rails

| Rail | Supplies |
|------|---------|
| **5V** (USB or external) | PIR VCC, HC-SR04 VCC, Relay VCC, LCD VCC |
| **3.3V** (ESP32 internal) | LDR module VCC (if 3.3V-compatible), I2C pull-ups |
| **GND** | All components share common ground |

> **Important:** The ESP32 GPIO pins output 3.3V. Relay IN pins are typically 3.3V-compatible.  
> Always share a **common GND** between the ESP32 and all 5V-powered modules.

---

## HC-SR04 Connections

```
HC-SR04
┌─────────────────┐
│  VCC  → 5V      │
│  TRIG → GPIO 5  │
│  ECHO → GPIO 18 │   ← Note: HC-SR04 ECHO outputs 5V; use a voltage divider
│  GND  → GND     │     (1kΩ + 2kΩ) to bring it to ~3.3V for ESP32 input
└─────────────────┘
```

**Voltage divider for ECHO (optional but recommended):**
```
HC-SR04 ECHO ──[1kΩ]──┬──[2kΩ]── GND
                       │
                    GPIO 18
```

---

## LDR Module Connections

```
LDR Digital Module
┌──────────────────┐
│  VCC  → 3.3V     │
│  GND  → GND      │
│  DO   → GPIO 34  │   Digital out: HIGH = dark, LOW = bright
│  AO   → (unused) │   Analog out (not used in this firmware)
└──────────────────┘
```

Adjust the potentiometer on the LDR module to set the light/dark threshold.

---

## Relay Module Connections

```
Relay Module (5V, active-low)
┌──────────────────────────┐
│  VCC  → 5V               │
│  GND  → GND              │
│  IN   → GPIO 26 (ESP32)  │  LOW = relay ON, HIGH = relay OFF
├──────────────────────────┤
│  COM  → Mains L (live)   │  ⚡ HIGH VOLTAGE — handle with care
│  NO   → Light load L     │  Normally Open: connects when relay ON
│  NC   → (unused)         │  Normally Closed
└──────────────────────────┘
```

> **⚠️ CAUTION:** The relay switches mains voltage (230V AC). Only qualified persons should wire the mains side. Ensure the relay module is rated for the load.

---

## LCD I2C Connections

```
LCD 16×2 with I2C Backpack (PCF8574)
┌──────────────────────────┐
│  VCC → 5V                │
│  GND → GND               │
│  SDA → GPIO 21           │
│  SCL → GPIO 22           │
│  I2C address: 0x27       │  (may be 0x3F on some modules)
└──────────────────────────┘
```

---

## LED Connections

```
GPIO 19 ──[220Ω]──► Red LED anode
                           │
                    Red LED cathode ── GND

GPIO 25 ──[220Ω]──► Green LED anode
                           │
                    Green LED cathode ── GND
```

---

## Buzzer Connection

```
GPIO 23 ──► Buzzer (+)
GND     ──► Buzzer (-)
```

For a **passive buzzer**, the firmware outputs a HIGH/LOW square wave.  
For an **active buzzer**, simply setting HIGH/LOW triggers the internal oscillator.
