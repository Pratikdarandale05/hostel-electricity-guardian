import React, { useState, useEffect } from 'react';
import { useDevice } from '../contexts/DeviceContext';
import {
  Clock,
  Filter,
  Eye,
  Lightbulb,
  Power,
  Wifi,
  WifiOff,
  Radio,
  AlertTriangle,
  RefreshCw
} from 'lucide-react';
import { API_BASE } from '../config';

const EVENT_FILTERS = [
  { value: '', label: 'All Events' },
  { value: 'motion_detected', label: 'Motion Detected' },
  { value: 'motion_stopped', label: 'Motion Stopped' },
  { value: 'light_on', label: 'Light Switched ON' },
  { value: 'light_off', label: 'Light Switched OFF' },
  { value: 'manual_control', label: 'Manual Control' },
  { value: 'automatic_mode', label: 'Automatic Mode' },
  { value: 'esp32_offline', label: 'ESP32 Disconnected' },
  { value: 'esp32_reconnected', label: 'ESP32 Reconnected' },
  { value: 'error', label: 'Sensor / System Errors' },
];

export default function EventHistory() {
  const { events: contextEvents, refreshHistory } = useDevice();
  const [selectedFilter, setSelectedFilter] = useState('');
  const [dbEvents, setDbEvents] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchFilteredHistory = (filterType) => {
    setLoading(true);
    const query = filterType ? `?type=${filterType}&limit=100` : '?limit=100';
    fetch(`${API_BASE}/history${query}`)
      .then(res => res.json())
      .then(data => {
        const list = Array.isArray(data) ? data : (data.events || []);
        setDbEvents(list);
      })
      .catch(err => console.error('Error fetching history:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchFilteredHistory(selectedFilter);
  }, [selectedFilter]);

  const displayEvents = dbEvents.length > 0 ? dbEvents : contextEvents;

  const getEventBadge = (type) => {
    switch (type) {
      case 'motion_detected':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-rose-500/10 text-rose-400 border border-rose-500/20">
            <Eye className="h-3 w-3" /> Motion Detected
          </span>
        );
      case 'motion_stopped':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-800 text-slate-400 border border-slate-700">
            <Clock className="h-3 w-3" /> Motion Stopped
          </span>
        );
      case 'light_on':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Lightbulb className="h-3 w-3" /> Light Switched ON
          </span>
        );
      case 'light_off':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-800 text-slate-400 border border-slate-700">
            <Power className="h-3 w-3" /> Light Switched OFF
          </span>
        );
      case 'manual_control':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <Radio className="h-3 w-3" /> Manual Control
          </span>
        );
      case 'automatic_mode':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20">
            <Radio className="h-3 w-3" /> Automatic Mode
          </span>
        );
      case 'esp32_offline':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-rose-500/20 text-rose-300 border border-rose-500/30">
            <WifiOff className="h-3 w-3" /> ESP32 Offline
          </span>
        );
      case 'esp32_reconnected':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Wifi className="h-3 w-3" /> ESP32 Reconnected
          </span>
        );
      case 'error':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-red-500/20 text-red-300 border border-red-500/30">
            <AlertTriangle className="h-3 w-3" /> Sensor Error
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-800 text-slate-300">
            {type}
          </span>
        );
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-3">
            Persistent Audit & Event History
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Immutable log of motion incidents, relay actuations, network status changes, and operator commands stored in SQLite.
          </p>
        </div>

        {/* Filter and Refresh Bar */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <select
              value={selectedFilter}
              onChange={(e) => setSelectedFilter(e.target.value)}
              className="bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-cyan-500 pr-8 font-medium cursor-pointer"
            >
              {EVENT_FILTERS.map(f => (
                <option key={f.value} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>
            <Filter className="h-3.5 w-3.5 text-slate-400 absolute right-3 top-3 pointer-events-none" />
          </div>

          <button
            onClick={() => fetchFilteredHistory(selectedFilter)}
            className="p-2.5 text-slate-400 hover:text-white bg-slate-900 border border-slate-700 rounded-xl transition-colors"
            title="Refresh from Database"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin text-cyan-400' : ''}`} />
          </button>
        </div>
      </div>

      {/* Events Table Container */}
      <div className="rounded-2xl bg-[#0f1629] border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#080d17] text-slate-400 border-b border-slate-800 uppercase tracking-wider font-mono text-[11px]">
              <tr>
                <th className="p-4 w-48">Timestamp</th>
                <th className="p-4 w-56">Event Classification</th>
                <th className="p-4">Description & Context</th>
                <th className="p-4 w-36 text-right">Identifier</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {displayEvents.length === 0 ? (
                <tr>
                  <td colSpan="4" className="p-12 text-center text-slate-500">
                    No events recorded in this category yet.
                  </td>
                </tr>
              ) : (
                displayEvents.map((ev, i) => (
                  <tr key={ev.id || i} className="hover:bg-slate-800/30 transition-colors">
                    <td className="p-4 text-slate-400 font-mono whitespace-nowrap">
                      {new Date(ev.timestamp).toLocaleString()}
                    </td>
                    <td className="p-4 whitespace-nowrap">
                      {getEventBadge(ev.event_type)}
                    </td>
                    <td className="p-4 text-slate-200 leading-relaxed">
                      {ev.description || 'System event triggered'}
                      {ev.details && (
                        <span className="block text-[11px] font-mono text-slate-400 mt-0.5">
                          {typeof ev.details === 'object' ? JSON.stringify(ev.details) : ev.details}
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-right font-mono text-slate-500 whitespace-nowrap">
                      #{ev.id || 'live'}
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
