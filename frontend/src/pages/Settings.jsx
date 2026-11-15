import React, { useState, useEffect } from 'react';
import {
  Settings as SettingsIcon,
  Save,
  Shield,
  Clock,
  Wifi,
  Terminal,
  AlertCircle,
  CheckCircle2,
  Lock
} from 'lucide-react';
import { API_BASE } from '../config';
import { useDevice } from '../contexts/DeviceContext';

export default function Settings() {
  const { addToast } = useDevice();
  const [settings, setSettings] = useState({
    PIN_REQUIRED: 'false',
    CONTROL_PIN: '1234',
    HEARTBEAT_TIMEOUT_MS: '15000',
    MOTION_TIMEOUT_S: '30'
  });

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE}/settings`)
      .then(res => res.json())
      .then(data => {
        if (data && typeof data === 'object') {
          setSettings(prev => ({ ...prev, ...data }));
        }
      })
      .catch(err => console.warn('Could not load settings:', err));
  }, []);

  const handleChange = (key, val) => {
    setSettings(prev => ({ ...prev, [key]: val }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      for (const [key, value] of Object.entries(settings)) {
        await fetch(`${API_BASE}/settings`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ key, value: String(value) })
        });
      }
      addToast('System settings persisted successfully', 'success');
    } catch (err) {
      addToast('Failed to save settings: ' + err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-3">
          System Configuration & Parameters
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          Customize security authorization, watchdog thresholds, and network connectivity settings.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Security & Access Section */}
        <div className="p-6 rounded-2xl bg-[#0f1629] border border-slate-800 space-y-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Security & Control PIN</h3>
              <p className="text-xs text-slate-400">Enforce passkey authorization before switching physical relays to manual mode.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            <div className="flex items-center justify-between p-4 rounded-xl bg-slate-900/80 border border-slate-800">
              <div>
                <span className="text-sm font-semibold text-white block">Require PIN for Manual Control</span>
                <span className="text-xs text-slate-400 mt-0.5 block">Prompts operator for PIN code</span>
              </div>
              <input
                type="checkbox"
                checked={settings.PIN_REQUIRED === 'true' || settings.PIN_REQUIRED === true}
                onChange={(e) => handleChange('PIN_REQUIRED', e.target.checked ? 'true' : 'false')}
                className="w-5 h-5 accent-cyan-500 cursor-pointer"
              />
            </div>

            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
              <label className="text-xs font-semibold text-slate-300 block mb-1.5 flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-cyan-400" /> Control Authorization PIN
              </label>
              <input
                type="password"
                value={settings.CONTROL_PIN || ''}
                onChange={(e) => handleChange('CONTROL_PIN', e.target.value)}
                placeholder="4-digit PIN (e.g. 1234)"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm font-mono text-white focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>
        </div>

        {/* Timers & Watchdog Section */}
        <div className="p-6 rounded-2xl bg-[#0f1629] border border-slate-800 space-y-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Automation Timers & Offline Watchdog</h3>
              <p className="text-xs text-slate-400">Tune the auto-shutoff delay and heartbeat failure detection window.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
              <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                Motion Hold-Time Timeout (seconds)
              </label>
              <input
                type="number"
                min="5"
                max="300"
                value={settings.MOTION_TIMEOUT_S || '30'}
                onChange={(e) => handleChange('MOTION_TIMEOUT_S', e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm font-mono text-white focus:outline-none focus:border-cyan-500"
              />
              <span className="text-[11px] text-slate-500 mt-1 block">
                Standard: 30 seconds after last motion before light deactivates.
              </span>
            </div>

            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
              <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                Heartbeat Loss Threshold (milliseconds)
              </label>
              <input
                type="number"
                min="5000"
                max="60000"
                step="1000"
                value={settings.HEARTBEAT_TIMEOUT_MS || '15000'}
                onChange={(e) => handleChange('HEARTBEAT_TIMEOUT_MS', e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm font-mono text-white focus:outline-none focus:border-cyan-500"
              />
              <span className="text-[11px] text-slate-500 mt-1 block">
                Time without telemetry before declaring ESP32 node offline.
              </span>
            </div>
          </div>
        </div>

        {/* Network & Hotspot Configuration Guide */}
        <div className="p-6 rounded-2xl bg-[#0f1629] border border-slate-800 space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Wifi className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Network & Laptop Hotspot Guidance</h3>
              <p className="text-xs text-slate-400">How to handle changing laptop IP addresses when restarting mobile hotspots.</p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-3 font-mono text-xs">
            <div className="flex items-center justify-between text-slate-300">
              <span>Configured Laptop IP:</span>
              <span className="text-cyan-400 font-bold px-2 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/30">
                10.173.18.232
              </span>
            </div>
            <div className="flex items-center justify-between text-slate-300">
              <span>Backend Listening Interface:</span>
              <span className="text-emerald-400 font-bold">0.0.0.0:3000 (All adapters)</span>
            </div>
            <div className="text-[11px] font-sans text-slate-400 pt-2 border-t border-slate-800/80 leading-relaxed">
              <strong>If your mobile hotspot reconnects and assigns a new IP:</strong>
              <ol className="list-decimal pl-5 mt-1 space-y-1">
                <li>Run <code className="text-cyan-400 bg-slate-900 px-1 py-0.5 rounded">ipconfig</code> in Windows PowerShell to find the new Wireless IPv4 address.</li>
                <li>Update <code className="text-cyan-400 bg-slate-900 px-1 py-0.5 rounded">BACKEND_HOST</code> in <code className="text-slate-300">esp32-firmware/wifi_config.h</code> and re-flash the ESP32.</li>
                <li>Update <code className="text-cyan-400 bg-slate-900 px-1 py-0.5 rounded">LAPTOP_IP</code> in backend <code className="text-slate-300">.env</code>.</li>
              </ol>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-xl bg-cyan-500 text-slate-950 text-xs font-bold hover:bg-cyan-400 transition-colors shadow-lg shadow-cyan-500/20 flex items-center gap-2"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
