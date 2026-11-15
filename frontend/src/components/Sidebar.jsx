import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Activity,
  Lightbulb,
  Zap,
  Clock,
  Cpu,
  Settings,
  Shield,
  Radio
} from 'lucide-react';
import { useDevice } from '../contexts/DeviceContext';

const NAV_ITEMS = [
  { path: '/', label: 'Overview', icon: LayoutDashboard },
  { path: '/monitoring', label: 'Live Monitoring', icon: Activity },
  { path: '/control', label: 'Light Control', icon: Lightbulb },
  { path: '/energy', label: 'Energy Monitoring', icon: Zap },
  { path: '/history', label: 'Event History', icon: Clock },
  { path: '/device', label: 'Device Status', icon: Cpu },
  { path: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar() {
  const { esp32Online, wsConnected } = useDevice();

  return (
    <aside className="w-64 bg-[#080d17] border-r border-slate-800/80 flex flex-col justify-between h-screen sticky top-0 select-none">
      <div>
        {/* Brand Header */}
        <div className="p-6 border-b border-slate-800/80 flex items-center space-x-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-cyan-600 to-blue-500 flex items-center justify-center shadow-lg shadow-cyan-500/20">
            <Shield className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-sm tracking-wide text-slate-100 uppercase">Hostel Guardian</h1>
            <p className="text-[11px] text-cyan-400 font-mono flex items-center gap-1 mt-0.5">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></span>
              IoT Energy Hub
            </p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="p-4 space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `flex items-center space-x-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                    isActive
                      ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Footer System Status */}
      <div className="p-4 m-4 rounded-xl bg-[#0f172a]/70 border border-slate-800 text-xs space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-slate-400 flex items-center gap-1.5">
            <Radio className="h-3.5 w-3.5 text-slate-400" />
            Backend WS
          </span>
          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono ${
            wsConnected ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
          }`}>
            <span className={`w-1.5 h-1.5 rounded-full ${wsConnected ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'}`}></span>
            {wsConnected ? 'Connected' : 'Offline'}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-slate-400 flex items-center gap-1.5">
            <Cpu className="h-3.5 w-3.5 text-slate-400" />
            ESP32 Node
          </span>
          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono ${
            esp32Online ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
          }`}>
            <span className={`w-1.5 h-1.5 rounded-full ${esp32Online ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'}`}></span>
            {esp32Online ? 'Online' : 'Offline'}
          </span>
        </div>
      </div>
    </aside>
  );
}
