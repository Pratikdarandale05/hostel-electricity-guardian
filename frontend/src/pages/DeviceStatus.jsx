import React from 'react';
import { useDevice } from '../contexts/DeviceContext';
import {
  Cpu,
  Wifi,
  Radio,
  Clock,
  Shield,
  Server,
  Layers,
  Terminal,
  ExternalLink
} from 'lucide-react';
import { CONFIG } from '../config';

export default function DeviceStatus() {
  const {
    esp32Online,
    wsConnected,
    lastSeen,
    firmware,
    esp32Ip,
    uptime
  } = useDevice();

  const formatUptime = (seconds) => {
    if (!seconds && seconds !== 0) return 'Offline / Unavailable';
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs} hours, ${mins} minutes, ${secs} seconds`;
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-3">
          Hardware Diagnostics & Network Status
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          Detailed operating parameters for the ESP32 micro-controller, Express server, and hotspot infrastructure.
        </p>
      </div>

      {/* Main Status Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* ESP32 IP Address */}
        <div className="p-6 rounded-2xl bg-[#0f1629] border border-slate-800 shadow-md space-y-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
            <Wifi className="h-4 w-4 text-cyan-400" />
            ESP32 Local IPv4
          </span>
          <p className="text-2xl font-mono font-bold text-white mt-1">
            {esp32Ip || 'Awaiting DHCP'}
          </p>
          <p className="text-xs text-slate-400">
            Assigned by Mobile Hotspot DHCP
          </p>
        </div>

        {/* Backend Node Connection */}
        <div className="p-6 rounded-2xl bg-[#0f1629] border border-slate-800 shadow-md space-y-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
            <Server className="h-4 w-4 text-cyan-400" />
            Backend REST & WS
          </span>
          <p className="text-2xl font-mono font-bold text-emerald-400 mt-1 flex items-center gap-2">
            {wsConnected ? 'Connected (Port 3000)' : 'Disconnected'}
          </p>
          <p className="text-xs text-slate-400">
            Express HTTP & WebSocket Engine
          </p>
        </div>

        {/* Last Heartbeat */}
        <div className="p-6 rounded-2xl bg-[#0f1629] border border-slate-800 shadow-md space-y-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
            <Clock className="h-4 w-4 text-cyan-400" />
            Last Telemetry Heartbeat
          </span>
          <p className="text-xl font-mono font-bold text-white mt-1">
            {lastSeen ? new Date(lastSeen).toLocaleTimeString() : 'No signal recorded'}
          </p>
          <p className="text-xs text-slate-400">
            Timeout threshold: 15,000 ms
          </p>
        </div>

        {/* Firmware Version */}
        <div className="p-6 rounded-2xl bg-[#0f1629] border border-slate-800 shadow-md space-y-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
            <Cpu className="h-4 w-4 text-cyan-400" />
            Firmware Version
          </span>
          <p className="text-2xl font-mono font-bold text-white mt-1">
            {firmware || '1.0.0'}
          </p>
          <p className="text-xs text-slate-400">
            C++ Arduino IDE Build
          </p>
        </div>

        {/* System Uptime */}
        <div className="p-6 rounded-2xl bg-[#0f1629] border border-slate-800 shadow-md space-y-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
            <Clock className="h-4 w-4 text-cyan-400" />
            ESP32 Device Uptime
          </span>
          <p className="text-base font-mono font-bold text-white mt-1">
            {formatUptime(uptime)}
          </p>
          <p className="text-xs text-slate-400">
            Continuous operation millis() count
          </p>
        </div>

        {/* Wi-Fi Link Quality */}
        <div className="p-6 rounded-2xl bg-[#0f1629] border border-slate-800 shadow-md space-y-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
            <Radio className="h-4 w-4 text-cyan-400" />
            Wi-Fi Client Status
          </span>
          <p className={`text-2xl font-bold mt-1 ${esp32Online ? 'text-emerald-400' : 'text-rose-400'}`}>
            {esp32Online ? '802.11 b/g/n (Active)' : 'Disconnected'}
          </p>
          <p className="text-xs text-slate-400">
            Connected to Shared Mobile Hotspot
          </p>
        </div>
      </div>

      {/* Hardware Pin Mapping Reference Table */}
      <div className="p-6 rounded-2xl bg-[#0f1629] border border-slate-800 space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <Layers className="h-4 w-4 text-cyan-400" />
          Configured GPIO Pin Assignment Reference
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 pt-2">
          <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
            <span className="text-[11px] text-slate-400 block">PIR Motion</span>
            <strong className="text-sm font-mono text-cyan-400 block mt-1">GPIO 27</strong>
            <span className="text-[10px] text-slate-500">INPUT (Digital)</span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
            <span className="text-[11px] text-slate-400 block">HC-SR04 TRIG</span>
            <strong className="text-sm font-mono text-cyan-400 block mt-1">GPIO 5</strong>
            <span className="text-[10px] text-slate-500">OUTPUT (Pulse)</span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
            <span className="text-[11px] text-slate-400 block">HC-SR04 ECHO</span>
            <strong className="text-sm font-mono text-cyan-400 block mt-1">GPIO 18</strong>
            <span className="text-[10px] text-slate-500">INPUT (Divider)</span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
            <span className="text-[11px] text-slate-400 block">LDR Digital</span>
            <strong className="text-sm font-mono text-cyan-400 block mt-1">GPIO 34</strong>
            <span className="text-[10px] text-slate-500">INPUT (HIGH=DARK)</span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
            <span className="text-[11px] text-slate-400 block">Relay Output</span>
            <strong className="text-sm font-mono text-amber-400 block mt-1">GPIO 26</strong>
            <span className="text-[10px] text-slate-500">OUTPUT (ACTIVE LOW)</span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
            <span className="text-[11px] text-slate-400 block">Red Status LED</span>
            <strong className="text-sm font-mono text-rose-400 block mt-1">GPIO 19</strong>
            <span className="text-[10px] text-slate-500">OUTPUT (Error/Offline)</span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
            <span className="text-[11px] text-slate-400 block">Green Status LED</span>
            <strong className="text-sm font-mono text-emerald-400 block mt-1">GPIO 25</strong>
            <span className="text-[10px] text-slate-500">OUTPUT (Active/Light)</span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
            <span className="text-[11px] text-slate-400 block">Piezo Buzzer</span>
            <strong className="text-sm font-mono text-cyan-400 block mt-1">GPIO 23</strong>
            <span className="text-[10px] text-slate-500">OUTPUT (Audio ACK)</span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
            <span className="text-[11px] text-slate-400 block">I2C LCD SDA</span>
            <strong className="text-sm font-mono text-cyan-400 block mt-1">GPIO 21</strong>
            <span className="text-[10px] text-slate-500">Data (Addr: 0x27)</span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
            <span className="text-[11px] text-slate-400 block">I2C LCD SCL</span>
            <strong className="text-sm font-mono text-cyan-400 block mt-1">GPIO 22</strong>
            <span className="text-[10px] text-slate-500">Clock (Addr: 0x27)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
