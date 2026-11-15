import React from 'react';
import Sidebar from './Sidebar';
import Toast from './Toast';
import { useDevice } from '../contexts/DeviceContext';
import { Wifi, Radio, Cpu, RefreshCw } from 'lucide-react';

export default function Layout({ children }) {
  const { esp32Online, wsConnected, firmware, esp32Ip, refreshStatus, refreshHistory } = useDevice();
  const isSimulation = firmware && firmware.includes('SIMULAT');

  return (
    <div className="flex min-h-screen bg-[#0a0f1a] text-slate-100">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-16 border-b border-slate-800/80 bg-[#080d17]/80 backdrop-blur sticky top-0 z-30 px-8 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <span className="font-semibold text-sm tracking-wide text-slate-200">
              Hostel Automation Console
            </span>
            {isSimulation ? (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 uppercase tracking-wider animate-pulse">
                Simulation Mode
              </span>
            ) : (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 uppercase tracking-wider">
                Production Hardware
              </span>
            )}
          </div>

          <div className="flex items-center space-x-4 text-xs font-mono">
            {esp32Ip && (
              <div className="hidden md:flex items-center space-x-2 text-slate-400 bg-slate-900/60 px-3 py-1.5 rounded-lg border border-slate-800">
                <Wifi className="h-3.5 w-3.5 text-slate-400" />
                <span>ESP IP: <strong className="text-slate-200 font-semibold">{esp32Ip}</strong></span>
              </div>
            )}

            <button
              onClick={() => {
                refreshStatus();
                refreshHistory();
              }}
              title="Refresh State"
              className="p-2 text-slate-400 hover:text-cyan-400 hover:bg-slate-800/60 rounded-lg transition-colors border border-slate-800"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
          </div>
        </header>

        {/* Main Body */}
        <main className="flex-1 p-8 overflow-y-auto">
          {children}
        </main>
      </div>

      <Toast />
    </div>
  );
}
