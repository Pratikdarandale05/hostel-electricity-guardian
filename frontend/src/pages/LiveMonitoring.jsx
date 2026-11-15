import React, { useState, useEffect } from 'react';
import { useDevice } from '../contexts/DeviceContext';
import {
  Activity,
  Radio,
  Eye,
  Sun,
  Moon,
  Ruler,
  Clock,
  Cpu,
  CheckCircle2,
  AlertTriangle,
  Flame
} from 'lucide-react';
import { API_BASE } from '../config';

export default function LiveMonitoring() {
  const {
    esp32Online,
    wsConnected,
    relayState,
    mode,
    motion,
    dark,
    distance,
    lastSeen,
    firmware,
    uptime
  } = useDevice();

  const [recentReadings, setRecentReadings] = useState([]);
  const isSimulation = firmware && firmware.includes('SIMULAT');

  useEffect(() => {
    // Fetch last 15 sensor readings from backend for trend table
    fetch(`${API_BASE}/sensors?limit=15`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setRecentReadings(data);
        else if (data?.readings) setRecentReadings(data.readings);
      })
      .catch(err => console.warn('Could not fetch sensor readings:', err));
  }, [lastSeen]);

  const formatUptime = (seconds) => {
    if (!seconds && seconds !== 0) return 'N/A';
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs}h ${mins}m ${secs}s`;
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Simulation Banner if simulated */}
      {isSimulation && (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-5 w-5 shrink-0 text-amber-400" />
            <div>
              <p className="text-sm font-semibold">Running in ESP32 SIMULATION Mode</p>
              <p className="text-xs text-amber-400/80">Synthetic sensor readings are currently being generated for local software validation.</p>
            </div>
          </div>
          <span className="text-xs font-mono px-3 py-1 bg-amber-500/20 rounded-md border border-amber-500/30">
            SIMULATOR-1.0
          </span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-3">
            Live Telemetry & Sensor Hub
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Real-time feed from PIR, LDR, and Ultrasonic distance sensor via ESP32 telemetry.
          </p>
        </div>

        {/* Live sync pill */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono">
            <span className={`w-2 h-2 rounded-full ${wsConnected ? 'bg-emerald-400 animate-ping' : 'bg-rose-400'}`}></span>
            <span className="text-slate-400">Stream:</span>
            <strong className={wsConnected ? 'text-emerald-400' : 'text-rose-400'}>
              {wsConnected ? 'ACTIVE (WebSocket)' : 'OFFLINE'}
            </strong>
          </div>
        </div>
      </div>

      {/* Sensor Gauge Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* PIR Sensor */}
        <div className={`p-6 rounded-2xl border transition-all ${
          motion
            ? 'bg-gradient-to-b from-rose-950/30 to-[#0f1629] border-rose-500/40 shadow-lg shadow-rose-950/20'
            : 'bg-[#0f1629] border-slate-800'
        }`}>
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Eye className="h-4 w-4 text-rose-400" />
              PIR Motion Sensor
            </span>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
              GPIO 27
            </span>
          </div>

          <div className="my-6 text-center">
            <div className={`inline-flex items-center justify-center w-20 h-20 rounded-2xl ${
              motion
                ? 'bg-rose-500/20 text-rose-400 border-2 border-rose-500/50 shadow-xl shadow-rose-500/20 animate-glow'
                : 'bg-slate-800/80 text-slate-500 border border-slate-700'
            }`}>
              <Eye className="h-10 w-10" />
            </div>

            <h3 className="text-2xl font-bold mt-4 text-white">
              {motion ? 'MOTION DETECTED' : 'CLEAR / NO MOTION'}
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              {motion ? 'Human occupancy active in room' : 'Zone currently vacant'}
            </p>
          </div>

          <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
            <span>Signal Logic:</span>
            <span className="font-mono font-semibold text-slate-200">
              {motion ? 'HIGH (1)' : 'LOW (0)'}
            </span>
          </div>
        </div>

        {/* LDR Sensor */}
        <div className={`p-6 rounded-2xl border transition-all ${
          dark
            ? 'bg-gradient-to-b from-indigo-950/30 to-[#0f1629] border-indigo-500/40 shadow-lg shadow-indigo-950/20'
            : 'bg-gradient-to-b from-amber-950/30 to-[#0f1629] border-amber-500/40 shadow-lg shadow-amber-950/20'
        }`}>
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              {dark ? <Moon className="h-4 w-4 text-indigo-400" /> : <Sun className="h-4 w-4 text-amber-400" />}
              LDR Ambient Light
            </span>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
              GPIO 34
            </span>
          </div>

          <div className="my-6 text-center">
            <div className={`inline-flex items-center justify-center w-20 h-20 rounded-2xl ${
              dark
                ? 'bg-indigo-500/20 text-indigo-400 border-2 border-indigo-500/50 shadow-xl shadow-indigo-500/20'
                : 'bg-amber-500/20 text-amber-400 border-2 border-amber-500/50 shadow-xl shadow-amber-500/20'
            }`}>
              {dark ? <Moon className="h-10 w-10" /> : <Sun className="h-10 w-10" />}
            </div>

            <h3 className="text-2xl font-bold mt-4 text-white">
              {dark ? 'DARK ROOM' : 'BRIGHT ROOM'}
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              {dark ? 'Threshold allows auto-light trigger' : 'Sufficient ambient light; light forced OFF'}
            </p>
          </div>

          <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
            <span>DO Pin Level:</span>
            <span className="font-mono font-semibold text-slate-200">
              {dark ? 'HIGH (Dark)' : 'LOW (Bright)'}
            </span>
          </div>
        </div>

        {/* HC-SR04 Ultrasonic Distance */}
        <div className="p-6 rounded-2xl bg-[#0f1629] border border-slate-800 shadow-md flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Ruler className="h-4 w-4 text-cyan-400" />
              Ultrasonic Distance
            </span>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
              T: 5 | E: 18
            </span>
          </div>

          <div className="my-6 text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
              <Ruler className="h-10 w-10" />
            </div>

            <h3 className="text-3xl font-bold mt-4 text-white font-mono">
              {distance !== null && distance !== undefined && distance >= 0
                ? `${Math.round(distance)} cm`
                : 'N/A'}
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Range: 2 cm to 400 cm (HC-SR04 sonar)
            </p>
          </div>

          <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400 font-mono">
            <span>Raw Echo:</span>
            <span className="text-cyan-400 font-semibold">
              {distance !== null && distance >= 0 ? `${(distance * 58.2).toFixed(0)} µs` : 'Timeout'}
            </span>
          </div>
        </div>
      </div>

      {/* Status Bar Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
          <span className="text-xs text-slate-400 block">Sensor Health</span>
          <span className="text-sm font-semibold text-emerald-400 flex items-center gap-1.5 mt-1">
            <CheckCircle2 className="h-4 w-4" /> Operational
          </span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
          <span className="text-xs text-slate-400 block">Last Packet Received</span>
          <span className="text-sm font-mono text-slate-200 mt-1 block">
            {lastSeen ? new Date(lastSeen).toLocaleTimeString() : 'Awaiting data'}
          </span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
          <span className="text-xs text-slate-400 block">ESP32 System Uptime</span>
          <span className="text-sm font-mono text-slate-200 mt-1 block">
            {formatUptime(uptime)}
          </span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
          <span className="text-xs text-slate-400 block">Firmware Build</span>
          <span className="text-sm font-mono text-cyan-400 mt-1 block">
            {firmware || '1.0.0-rel'}
          </span>
        </div>
      </div>

      {/* Historical Telemetry Stream Table */}
      <div className="rounded-2xl bg-[#0f1629] border border-slate-800 p-6">
        <h3 className="text-base font-bold text-white mb-4 flex items-center justify-between">
          <span>Recent Telemetry Frames</span>
          <span className="text-xs text-slate-400 font-normal">Auto-refreshed via WebSocket</span>
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-900/80 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-3">Time</th>
                <th className="p-3">PIR Motion</th>
                <th className="p-3">LDR Ambient</th>
                <th className="p-3">Distance</th>
                <th className="p-3">Relay State</th>
                <th className="p-3">Mode</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {recentReadings.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-6 text-center text-slate-500 font-sans">
                    Awaiting telemetry frames from ESP32...
                  </td>
                </tr>
              ) : (
                recentReadings.slice(0, 10).map((r, i) => (
                  <tr key={r.id || i} className="hover:bg-slate-800/30">
                    <td className="p-3 text-slate-400">
                      {new Date(r.timestamp).toLocaleTimeString()}
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded ${r.pir_motion === 1 ? 'bg-rose-500/10 text-rose-400 font-bold' : 'text-slate-500'}`}>
                        {r.pir_motion === 1 ? 'MOTION' : 'CLEAR'}
                      </span>
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded ${r.ldr_dark === 1 ? 'bg-indigo-500/10 text-indigo-400' : 'bg-amber-500/10 text-amber-400'}`}>
                        {r.ldr_dark === 1 ? 'DARK' : 'BRIGHT'}
                      </span>
                    </td>
                    <td className="p-3 text-slate-300">
                      {r.distance_cm !== null ? `${Math.round(r.distance_cm)} cm` : '-'}
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded ${r.relay_state === 1 ? 'bg-amber-500/10 text-amber-400 font-bold' : 'text-slate-500'}`}>
                        {r.relay_state === 1 ? 'ON' : 'OFF'}
                      </span>
                    </td>
                    <td className="p-3 text-slate-400">
                      {r.mode || 'AUTO'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
