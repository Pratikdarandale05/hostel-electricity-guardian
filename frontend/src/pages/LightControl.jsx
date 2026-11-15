import React, { useState } from 'react';
import { useDevice } from '../contexts/DeviceContext';
import {
  Lightbulb,
  Radio,
  Power,
  ShieldAlert,
  Clock,
  CheckCircle2,
  Hourglass,
  Lock,
  Info
} from 'lucide-react';

export default function LightControl() {
  const {
    relayState,
    mode,
    pendingCommand,
    acknowledgedCommand,
    lastSwitched,
    sendControlCommand
  } = useDevice();

  const [pin, setPin] = useState('');
  const [showPinModal, setShowPinModal] = useState(false);
  const [selectedTargetMode, setSelectedTargetMode] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const isLightOn = relayState === 1;
  const isCommandPending = Boolean(pendingCommand);

  const handleModeClick = (targetMode) => {
    if (isCommandPending) return;

    // Check if mode is manual and if PIN is set or requested
    setSelectedTargetMode(targetMode);
    setShowPinModal(true);
  };

  const confirmModeSwitch = async (e) => {
    if (e) e.preventDefault();
    if (!selectedTargetMode) return;

    setSubmitting(true);
    const res = await sendControlCommand(selectedTargetMode, pin);
    setSubmitting(false);

    if (res.success) {
      setShowPinModal(false);
      setPin('');
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-3">
          Lighting Mode & Relay Control
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          Switch between autonomous occupancy detection and manual override states. Commands require round-trip ESP32 acknowledgement.
        </p>
      </div>

      {/* Main Mode Selection Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* 1. AUTO MODE */}
        <div
          onClick={() => !isCommandPending && handleModeClick('AUTO')}
          className={`p-6 rounded-2xl border-2 transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between ${
            mode === 'AUTO'
              ? 'bg-cyan-950/20 border-cyan-500 shadow-xl shadow-cyan-500/10'
              : 'bg-[#0f1629] border-slate-800 hover:border-slate-700'
          } ${isCommandPending ? 'opacity-60 cursor-not-allowed' : ''}`}
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className={`p-3 rounded-xl ${mode === 'AUTO' ? 'bg-cyan-500/20 text-cyan-400' : 'bg-slate-800 text-slate-400'}`}>
                <Radio className="h-6 w-6" />
              </span>
              {mode === 'AUTO' && (
                <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-cyan-500 text-slate-950 uppercase tracking-wider">
                  Active Default
                </span>
              )}
            </div>

            <h3 className="text-xl font-bold text-white">AUTO Mode</h3>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              Relay triggers automatically:
              <br />• DARK + Motion → <strong>Light ON</strong>
              <br />• DARK + No Motion → <strong>30s Countdown</strong>
              <br />• BRIGHT room → <strong>Light forced OFF</strong>
            </p>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs">
            <span className="text-slate-400 font-mono">Autonomous:</span>
            <span className="text-emerald-400 font-semibold">Works Offline</span>
          </div>
        </div>

        {/* 2. MANUAL ON */}
        <div
          onClick={() => !isCommandPending && handleModeClick('MANUAL_ON')}
          className={`p-6 rounded-2xl border-2 transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between ${
            mode === 'MANUAL_ON'
              ? 'bg-amber-950/20 border-amber-500 shadow-xl shadow-amber-500/10'
              : 'bg-[#0f1629] border-slate-800 hover:border-slate-700'
          } ${isCommandPending ? 'opacity-60 cursor-not-allowed' : ''}`}
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className={`p-3 rounded-xl ${mode === 'MANUAL_ON' ? 'bg-amber-500/20 text-amber-400' : 'bg-slate-800 text-slate-400'}`}>
                <Lightbulb className="h-6 w-6" />
              </span>
              {mode === 'MANUAL_ON' && (
                <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-amber-500 text-slate-950 uppercase tracking-wider">
                  Active Override
                </span>
              )}
            </div>

            <h3 className="text-xl font-bold text-white">MANUAL ON</h3>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              Forces relay contact CLOSED immediately.
              <br />• Ignores ambient light readings
              <br />• Ignores motion timeout
              <br />• Light stays ON until changed
            </p>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs">
            <span className="text-slate-400 font-mono">Override State:</span>
            <span className="text-amber-400 font-semibold">Continuous ON</span>
          </div>
        </div>

        {/* 3. MANUAL OFF */}
        <div
          onClick={() => !isCommandPending && handleModeClick('MANUAL_OFF')}
          className={`p-6 rounded-2xl border-2 transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between ${
            mode === 'MANUAL_OFF'
              ? 'bg-rose-950/20 border-rose-500 shadow-xl shadow-rose-500/10'
              : 'bg-[#0f1629] border-slate-800 hover:border-slate-700'
          } ${isCommandPending ? 'opacity-60 cursor-not-allowed' : ''}`}
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className={`p-3 rounded-xl ${mode === 'MANUAL_OFF' ? 'bg-rose-500/20 text-rose-400' : 'bg-slate-800 text-slate-400'}`}>
                <Power className="h-6 w-6" />
              </span>
              {mode === 'MANUAL_OFF' && (
                <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-rose-500 text-slate-950 uppercase tracking-wider">
                  Active Override
                </span>
              )}
            </div>

            <h3 className="text-xl font-bold text-white">MANUAL OFF</h3>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              Forces relay contact OPEN immediately.
              <br />• Light remains OFF regardless of darkness or motion
              <br />• Recommended for vacation/curfew mode
            </p>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs">
            <span className="text-slate-400 font-mono">Override State:</span>
            <span className="text-rose-400 font-semibold">Forced OFF</span>
          </div>
        </div>
      </div>

      {/* Separate Status & Command Execution Panels */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Relay & Switching Timeline */}
        <div className="p-6 rounded-2xl bg-[#0f1629] border border-slate-800 space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Power className="h-4 w-4 text-cyan-400" />
            Physical Relay Hardware State
          </h3>

          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-400 block">GPIO 26 Relay Coil</span>
              <span className="text-lg font-bold font-mono text-white mt-0.5 block">
                {isLightOn ? 'ENERGIZED (LOW)' : 'DE-ENERGIZED (HIGH)'}
              </span>
              <span className="text-[11px] text-slate-400 mt-1 block">
                Polarity: ACTIVE LOW relay module
              </span>
            </div>

            <div className={`px-4 py-2 rounded-xl text-sm font-bold font-mono tracking-wider ${
              isLightOn ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20' : 'bg-slate-800 text-slate-400'
            }`}>
              {isLightOn ? 'LIGHT ON' : 'LIGHT OFF'}
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-400 font-mono pt-2">
            <span className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" /> Last Switched:
            </span>
            <span className="text-slate-200">
              {lastSwitched ? new Date(lastSwitched).toLocaleString() : 'No switching event recorded'}
            </span>
          </div>
        </div>

        {/* Command Lifecycle & Round-Trip ACK */}
        <div className="p-6 rounded-2xl bg-[#0f1629] border border-slate-800 space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-cyan-400" />
            Command Lifecycle Status
          </h3>

          {/* Pending Command Pill */}
          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400 font-mono flex items-center gap-1.5">
                <Hourglass className={`h-3.5 w-3.5 ${isCommandPending ? 'text-amber-400 animate-spin' : 'text-slate-500'}`} />
                Pending Queue:
              </span>
              {isCommandPending ? (
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse">
                  AWAITING ESP32 ACK
                </span>
              ) : (
                <span className="text-slate-500 font-mono">None (Queue Empty)</span>
              )}
            </div>

            {isCommandPending && (
              <p className="text-xs text-amber-200/90 font-mono pt-1">
                Target: {pendingCommand.mode || pendingCommand.payload} | Command #{pendingCommand.id}
              </p>
            )}
          </div>

          {/* Last Acknowledged Command */}
          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400 font-mono flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                Last Confirmed by ESP32:
              </span>
              <span className="text-emerald-400 font-mono font-bold">
                {acknowledgedCommand ? 'ACKNOWLEDGED' : 'Awaiting sync'}
              </span>
            </div>

            {acknowledgedCommand && (
              <p className="text-xs text-slate-300 font-mono">
                Command #{acknowledgedCommand.command_id} confirmed by ESP32 firmware
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Safety Notice */}
      <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-800 text-xs text-slate-400 flex items-start gap-3">
        <Info className="h-4 w-4 shrink-0 text-cyan-400 mt-0.5" />
        <p>
          <strong>Fail-safe Architecture:</strong> In case of Wi-Fi or backend loss, the ESP32 retains its last established mode. In AUTO mode, local sensors continue running the 30-second motion and light threshold timers without needing server connectivity.
        </p>
      </div>

      {/* Confirmation & PIN Modal */}
      {showPinModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0f172a] border border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-5">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                <Lock className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-bold text-white text-base">Confirm Control Command</h3>
                <p className="text-xs text-slate-400">Switching mode to <strong className="text-cyan-400">{selectedTargetMode}</strong></p>
              </div>
            </div>

            <form onSubmit={confirmModeSwitch} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-slate-300 block mb-1.5">
                  Control Authorization PIN (if enabled)
                </label>
                <input
                  type="password"
                  placeholder="Enter PIN (Default: 1234 or leave blank if disabled)"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-mono"
                />
                <span className="text-[11px] text-slate-500 mt-1 block">
                  Configurable in Settings tab to protect relay switching.
                </span>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPinModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 text-xs font-bold hover:bg-cyan-400 transition-colors flex items-center gap-2"
                >
                  {submitting ? 'Transmitting...' : 'Confirm & Transmit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
