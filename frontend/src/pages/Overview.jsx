import React from 'react';
import { useDevice } from '../contexts/DeviceContext';
import {
  Wifi,
  WifiOff,
  Lightbulb,
  Radio,
  Eye,
  Sun,
  Moon,
  Ruler,
  AlertOctagon,
  BatteryCharging,
  Flame,
  ArrowRight
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Overview() {
  const {
    esp32Online,
    relayState,
    mode,
    motion,
    dark,
    distance,
    totalMotionEvents,
    lastSeen,
    firmware
  } = useDevice();

  const isLightOn = relayState === 1;

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Top Banner & Quick Summary */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-[#0f172a] to-[#0a1120] border border-slate-800 shadow-xl">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-3">
            System Overview
            <span className="text-xs px-2.5 py-1 font-mono font-medium rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              v{firmware || '1.0.0'}
            </span>
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Real-time hostel occupancy, lighting automation & telemetry monitoring.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/control"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-500 text-slate-950 font-semibold text-xs tracking-wide hover:bg-cyan-400 transition-colors shadow-lg shadow-cyan-500/20"
          >
            Manage Lighting <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            to="/monitoring"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 text-slate-200 font-semibold text-xs tracking-wide hover:bg-slate-700 transition-colors border border-slate-700"
          >
            Live Sensors
          </Link>
        </div>
      </div>

      {/* Primary 9 Status Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {/* 1. ESP32 Online / Offline */}
        <div className="p-5 rounded-2xl bg-[#0f1629] border border-slate-800/80 shadow-md relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Device Connection</p>
              <h3 className="text-2xl font-bold mt-1 text-white">
                {esp32Online ? 'ESP32 Online' : 'ESP32 Offline'}
              </h3>
            </div>
            <div className={`p-3 rounded-xl ${esp32Online ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'}`}>
              {esp32Online ? <Wifi className="h-6 w-6" /> : <WifiOff className="h-6 w-6" />}
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between text-xs text-slate-400 font-mono">
            <span>Last Heartbeat</span>
            <span className={esp32Online ? 'text-emerald-400' : 'text-slate-500'}>
              {lastSeen ? new Date(lastSeen).toLocaleTimeString() : 'No signal'}
            </span>
          </div>
        </div>

        {/* 2. Room Light ON / OFF */}
        <div className="p-5 rounded-2xl bg-[#0f1629] border border-slate-800/80 shadow-md relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Room Lighting</p>
              <h3 className="text-2xl font-bold mt-1 text-white flex items-center gap-2">
                {isLightOn ? 'Light ON' : 'Light OFF'}
                {isLightOn && <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping"></span>}
              </h3>
            </div>
            <div className={`p-3 rounded-xl ${isLightOn ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30' : 'bg-slate-800 text-slate-500'}`}>
              <Lightbulb className="h-6 w-6" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between text-xs text-slate-400 font-mono">
            <span>Relay GPIO 26</span>
            <span className={isLightOn ? 'text-amber-400 font-semibold' : 'text-slate-500'}>
              {isLightOn ? 'CLOSED (ACTIVE LOW)' : 'OPEN'}
            </span>
          </div>
        </div>

        {/* 3. Current Mode */}
        <div className="p-5 rounded-2xl bg-[#0f1629] border border-slate-800/80 shadow-md relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Control Mode</p>
              <h3 className="text-2xl font-bold mt-1 text-white">
                {mode === 'AUTO' ? 'AUTO' : mode === 'MANUAL_ON' ? 'MANUAL ON' : 'MANUAL OFF'}
              </h3>
            </div>
            <div className="p-3 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Radio className="h-6 w-6" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between text-xs text-slate-400 font-mono">
            <span>Rule Behavior</span>
            <span className="text-cyan-400 font-medium">
              {mode === 'AUTO' ? 'Sensor Driven (30s)' : 'Manual Override'}
            </span>
          </div>
        </div>

        {/* 4. Motion Status */}
        <div className="p-5 rounded-2xl bg-[#0f1629] border border-slate-800/80 shadow-md relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">PIR Occupancy</p>
              <h3 className="text-2xl font-bold mt-1 text-white flex items-center gap-2">
                {motion ? 'Motion Detected' : 'No Motion'}
                {motion && <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse"></span>}
              </h3>
            </div>
            <div className={`p-3 rounded-xl ${motion ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' : 'bg-slate-800 text-slate-500'}`}>
              <Eye className="h-6 w-6" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between text-xs text-slate-400 font-mono">
            <span>PIR Sensor</span>
            <span className={motion ? 'text-rose-400 font-semibold' : 'text-slate-500'}>
              GPIO 27: {motion ? 'HIGH' : 'LOW'}
            </span>
          </div>
        </div>

        {/* 5. Brightness Status */}
        <div className="p-5 rounded-2xl bg-[#0f1629] border border-slate-800/80 shadow-md relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Ambient Light</p>
              <h3 className="text-2xl font-bold mt-1 text-white">
                {dark ? 'DARK Room' : 'BRIGHT Room'}
              </h3>
            </div>
            <div className={`p-3 rounded-xl ${dark ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'}`}>
              {dark ? <Moon className="h-6 w-6" /> : <Sun className="h-6 w-6" />}
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between text-xs text-slate-400 font-mono">
            <span>LDR Sensor</span>
            <span className="text-slate-300">
              GPIO 34: {dark ? 'HIGH (Dark)' : 'LOW (Bright)'}
            </span>
          </div>
        </div>

        {/* 6. Distance */}
        <div className="p-5 rounded-2xl bg-[#0f1629] border border-slate-800/80 shadow-md relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Ultrasonic Proximity</p>
              <h3 className="text-2xl font-bold mt-1 text-white font-mono">
                {distance !== null && distance !== undefined && distance >= 0
                  ? `${Math.round(distance)} cm`
                  : 'Out of range'}
              </h3>
            </div>
            <div className="p-3 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Ruler className="h-6 w-6" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between text-xs text-slate-400 font-mono">
            <span>HC-SR04</span>
            <span className="text-slate-300">TRIG: 5 | ECHO: 18</span>
          </div>
        </div>

        {/* 7. Current Consumption Availability */}
        <div className="p-5 rounded-2xl bg-[#0f1629] border border-amber-900/30 shadow-md relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-amber-400/90 uppercase tracking-wider">Current Sensor (ACS712)</p>
              <h3 className="text-xl font-bold mt-1 text-slate-300 flex items-center gap-2">
                Unavailable
              </h3>
            </div>
            <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <AlertOctagon className="h-6 w-6" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between text-xs text-slate-400">
            <span>Hardware Status</span>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-amber-500/10 text-amber-400 border border-amber-500/20 font-semibold">
              NOT CONNECTED
            </span>
          </div>
        </div>

        {/* 8. Daily Energy Availability */}
        <div className="p-5 rounded-2xl bg-[#0f1629] border border-amber-900/30 shadow-md relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-amber-400/90 uppercase tracking-wider">Voltage & Energy (kWh)</p>
              <h3 className="text-xl font-bold mt-1 text-slate-300">
                Not Configured
              </h3>
            </div>
            <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <BatteryCharging className="h-6 w-6" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between text-xs text-slate-400">
            <span>Metering Policy</span>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-800 text-slate-400 font-semibold">
              NO FAKE VALUES
            </span>
          </div>
        </div>

        {/* 9. Total Motion Events */}
        <div className="p-5 rounded-2xl bg-[#0f1629] border border-slate-800/80 shadow-md relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Total Motion Events</p>
              <h3 className="text-2xl font-bold mt-1 text-white font-mono">
                {totalMotionEvents}
              </h3>
            </div>
            <div className="p-3 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Flame className="h-6 w-6" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between text-xs text-slate-400 font-mono">
            <span>Audit Trail</span>
            <Link to="/history" className="text-cyan-400 hover:underline">
              View Log →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
