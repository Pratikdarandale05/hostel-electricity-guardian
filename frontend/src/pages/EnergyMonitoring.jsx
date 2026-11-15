import React, { useState, useEffect } from 'react';
import {
  Zap,
  AlertTriangle,
  Cpu,
  Layers,
  CheckSquare,
  Square,
  ShieldAlert,
  HelpCircle,
  Activity
} from 'lucide-react';
import { API_BASE } from '../config';

export default function EnergyMonitoring() {
  const [energyInfo, setEnergyInfo] = useState({
    acs712_connected: false,
    voltage_configured: false,
    message: 'ACS712 not connected. Voltage measurement not configured. Energy data unavailable.'
  });

  useEffect(() => {
    fetch(`${API_BASE}/energy`)
      .then(res => res.json())
      .then(data => setEnergyInfo(data))
      .catch(err => console.warn('Could not fetch energy metadata:', err));
  }, []);

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-3">
          Energy & Power Telemetry
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          Rigorous hardware metering interface. Values are displayed only from calibrated, verified hardware transducers.
        </p>
      </div>

      {/* Primary Hardware Status Notice */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-amber-950/30 to-[#0f1629] border border-amber-500/40 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <div className="p-3.5 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 shrink-0">
            <AlertTriangle className="h-7 w-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-white">Power Telemetry Hardware Not Detected</h3>
              <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                PENDING SENSORS
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
              In accordance with electrical safety and measurement integrity standards, synthetic or estimated current (Amps), real power (Watts), and cumulative energy (kWh) are strictly withheld until calibrated sensors are physically installed.
            </p>
          </div>
        </div>
      </div>

      {/* Sensor Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* ACS712 Current Sensor */}
        <div className="p-6 rounded-2xl bg-[#0f1629] border border-slate-800 shadow-md space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <Activity className="h-4 w-4 text-cyan-400" />
              ACS712 Current Transducer
            </span>
            <span className="px-2.5 py-1 rounded text-[11px] font-mono font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20">
              NOT CONNECTED
            </span>
          </div>

          <div className="p-5 rounded-xl bg-slate-900/80 border border-slate-800 text-center my-4">
            <span className="text-3xl font-mono font-bold text-slate-600 block">
              --.- A
            </span>
            <span className="text-xs text-slate-500 mt-1 block">
              RMS Current: Signal line unbonded
            </span>
          </div>

          <div className="space-y-2 text-xs text-slate-400">
            <div className="flex justify-between py-1 border-b border-slate-800/60">
              <span>Sensor Support:</span>
              <span className="text-slate-200 font-mono">ACS712-05B / 20A / 30A Hall Effect</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800/60">
              <span>Analog Pin Assignment:</span>
              <span className="text-cyan-400 font-mono">ADC1 (e.g. GPIO 35 / 32)</span>
            </div>
            <div className="flex justify-between py-1">
              <span>Zero-Current Offset:</span>
              <span className="text-slate-200 font-mono">VCC / 2 (2.50 V nominal)</span>
            </div>
          </div>
        </div>

        {/* AC Voltage Transducer */}
        <div className="p-6 rounded-2xl bg-[#0f1629] border border-slate-800 shadow-md space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <Zap className="h-4 w-4 text-amber-400" />
              AC Voltage Measurement
            </span>
            <span className="px-2.5 py-1 rounded text-[11px] font-mono font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20">
              NOT CONFIGURED
            </span>
          </div>

          <div className="p-5 rounded-xl bg-slate-900/80 border border-slate-800 text-center my-4">
            <span className="text-3xl font-mono font-bold text-slate-600 block">
              ---.- V
            </span>
            <span className="text-xs text-slate-500 mt-1 block">
              Line Voltage: Transducer uncalibrated
            </span>
          </div>

          <div className="space-y-2 text-xs text-slate-400">
            <div className="flex justify-between py-1 border-b border-slate-800/60">
              <span>Recommended Transducer:</span>
              <span className="text-slate-200 font-mono">ZMPT101B Precision Voltage Module</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800/60">
              <span>Mains Isolation:</span>
              <span className="text-slate-200 font-mono">Galvanic transformer (4 kV isolation)</span>
            </div>
            <div className="flex justify-between py-1">
              <span>Grid Frequency:</span>
              <span className="text-slate-200 font-mono">50 Hz / 60 Hz sampling loop</span>
            </div>
          </div>
        </div>
      </div>

      {/* Integration Roadmap & Hardware Upgrade Plan */}
      <div className="p-6 rounded-2xl bg-[#0f1629] border border-slate-800 space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Hardware Upgrade & Calibration Roadmap</h3>
              <p className="text-xs text-slate-400">Step-by-step checklist to enable live energy metering and automated electricity billing tracking.</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800/80 space-y-2">
            <div className="flex items-center gap-2 text-slate-200 text-sm font-semibold">
              <Square className="h-4 w-4 text-cyan-400" />
              <span>Phase 1: Wire ACS712 Current Sensor</span>
            </div>
            <p className="text-xs text-slate-400 pl-6 leading-relaxed">
              Connect ACS712 OUT to ESP32 ADC pin (e.g. GPIO 35). Wire load in series with terminal blocks. Ensure decoupling capacitor across VCC/GND.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800/80 space-y-2">
            <div className="flex items-center gap-2 text-slate-200 text-sm font-semibold">
              <Square className="h-4 w-4 text-cyan-400" />
              <span>Phase 2: Install ZMPT101B Voltage Transformer</span>
            </div>
            <p className="text-xs text-slate-400 pl-6 leading-relaxed">
              Connect ZMPT101B signal to ADC pin (e.g. GPIO 32). Calibrate potentiometer against a true-RMS multimeter reading 230V AC.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800/80 space-y-2">
            <div className="flex items-center gap-2 text-slate-200 text-sm font-semibold">
              <Square className="h-4 w-4 text-cyan-400" />
              <span>Phase 3: Flash Power Calculation Loop</span>
            </div>
            <p className="text-xs text-slate-400 pl-6 leading-relaxed">
              Update ESP32 firmware loop to sample current & voltage at 1000 Hz, compute True RMS power (P = V_rms * I_rms * pf), and integrate energy (kWh = P * dt / 3600000).
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800/80 space-y-2">
            <div className="flex items-center gap-2 text-slate-200 text-sm font-semibold">
              <Square className="h-4 w-4 text-cyan-400" />
              <span>Phase 4: Activate Dashboard Billing Widgets</span>
            </div>
            <p className="text-xs text-slate-400 pl-6 leading-relaxed">
              Once backend receives non-null current_ma and voltage_v, real-time power cards and daily tariff accumulation will automatically activate.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
