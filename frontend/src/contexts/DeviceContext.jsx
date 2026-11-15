import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { API_BASE, WS_URL } from '../config';

const DeviceContext = createContext(null);

export function DeviceProvider({ children }) {
  const [deviceState, setDeviceState] = useState({
    esp32Online: false,
    relayState: 0,
    mode: 'AUTO',
    motion: false,
    dark: false,
    distance: null,
    lastSeen: null,
    firmware: null,
    esp32Ip: null,
    uptime: null,
    pendingCommand: null,
    acknowledgedCommand: null,
    lastSwitched: null
  });

  const [wsConnected, setWsConnected] = useState(false);
  const [events, setEvents] = useState([]);
  const [totalMotionEvents, setTotalMotionEvents] = useState(0);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState([]);

  const wsRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);

  const addToast = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4500);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  // Fetch initial REST status
  const fetchStatus = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/status`);
      if (res.ok) {
        const data = await res.json();
        setDeviceState(prev => ({
          ...prev,
          esp32Online: data.esp32_online || false,
          relayState: data.relay_state !== undefined ? data.relay_state : prev.relayState,
          mode: data.mode || prev.mode,
          motion: data.motion || false,
          dark: data.dark || false,
          distance: data.distance !== undefined ? data.distance : prev.distance,
          lastSeen: data.last_seen || prev.lastSeen,
          firmware: data.firmware_version || prev.firmware,
          esp32Ip: data.esp32_ip || prev.esp32Ip,
          uptime: data.uptime || prev.uptime
        }));
      }
    } catch (err) {
      console.warn('Initial fetchStatus error:', err);
    }
  }, []);

  // Fetch history to get event count and recent events
  const fetchHistory = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/history?limit=50`);
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data) ? data : (data.events || []);
        setEvents(list);
        const motionCount = list.filter(e => e.event_type === 'motion_detected').length;
        setTotalMotionEvents(motionCount);
      }
    } catch (err) {
      console.warn('Initial fetchHistory error:', err);
    }
  }, []);

  // WebSocket connection & handling
  const connectWs = useCallback(() => {
    try {
      const ws = new WebSocket(WS_URL);
      wsRef.current = ws;

      ws.onopen = () => {
        setWsConnected(true);
        console.log('[WS] Connected to backend');
      };

      ws.onmessage = (msgEvent) => {
        try {
          const packet = JSON.parse(msgEvent.data);
          const { type, data } = packet;

          switch (type) {
            case 'connected':
              if (data?.device_state) {
                const s = data.device_state;
                setDeviceState(prev => ({
                  ...prev,
                  esp32Online: s.esp32_online || false,
                  relayState: s.relay_state ?? prev.relayState,
                  mode: s.mode || prev.mode,
                  motion: s.motion ?? prev.motion,
                  dark: s.dark ?? prev.dark,
                  distance: s.distance ?? prev.distance,
                  lastSeen: s.last_seen ?? prev.lastSeen,
                  firmware: s.firmware_version ?? prev.firmware,
                  esp32Ip: s.esp32_ip ?? prev.esp32Ip,
                  uptime: s.uptime ?? prev.uptime
                }));
              }
              break;

            case 'telemetry':
              setDeviceState(prev => {
                const prevRelay = prev.relayState;
                const newRelay = data.relay_state;
                const switched = (prevRelay !== null && newRelay !== null && prevRelay !== newRelay)
                  ? new Date().toISOString()
                  : prev.lastSwitched;

                return {
                  ...prev,
                  esp32Online: true,
                  relayState: data.relay_state,
                  mode: data.mode || prev.mode,
                  motion: data.pir_motion === 1,
                  dark: data.ldr_dark === 1,
                  distance: data.distance_cm,
                  lastSeen: data.timestamp || new Date().toISOString(),
                  firmware: data.firmware_version || prev.firmware,
                  esp32Ip: data.esp32_ip || prev.esp32Ip,
                  uptime: data.uptime_seconds || prev.uptime,
                  lastSwitched: switched
                };
              });
              break;

            case 'event':
              setEvents(prev => [data, ...prev.slice(0, 99)]);
              if (data.event_type === 'motion_detected') {
                setTotalMotionEvents(c => c + 1);
              }
              if (data.event_type === 'light_on' || data.event_type === 'light_off') {
                setDeviceState(prev => ({ ...prev, lastSwitched: data.timestamp || new Date().toISOString() }));
              }
              break;

            case 'command_queued':
              setDeviceState(prev => ({
                ...prev,
                pendingCommand: data
              }));
              addToast(`Command queued: ${data.payload || data.command_type}. Awaiting ESP32 ACK...`, 'warning');
              break;

            case 'command_ack':
              setDeviceState(prev => ({
                ...prev,
                pendingCommand: null,
                acknowledgedCommand: data
              }));
              addToast(`ESP32 Acknowledged: ${data.status} (Command #${data.command_id})`, 'success');
              break;

            case 'esp32_offline':
              setDeviceState(prev => ({ ...prev, esp32Online: false }));
              addToast('ESP32 Heartbeat lost: Device Offline', 'error');
              break;

            case 'esp32_reconnected':
              setDeviceState(prev => ({ ...prev, esp32Online: true }));
              addToast('ESP32 Reconnected to Backend', 'success');
              break;

            default:
              break;
          }
        } catch (e) {
          console.error('[WS] Parse error:', e);
        }
      };

      ws.onclose = () => {
        setWsConnected(false);
        console.warn('[WS] Disconnected. Reconnecting in 3s...');
        reconnectTimeoutRef.current = setTimeout(connectWs, 3000);
      };

      ws.onerror = (err) => {
        console.error('[WS] Error:', err);
        ws.close();
      };
    } catch (err) {
      console.error('[WS] Connection failed:', err);
      reconnectTimeoutRef.current = setTimeout(connectWs, 3000);
    }
  }, [addToast]);

  useEffect(() => {
    fetchStatus();
    fetchHistory().finally(() => setLoading(false));
    connectWs();

    const interval = setInterval(fetchStatus, 5000);

    return () => {
      clearInterval(interval);
      if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
      if (wsRef.current) wsRef.current.close();
    };
  }, [fetchStatus, fetchHistory, connectWs]);

  // Send control command
  const sendControlCommand = async (mode, pin = '') => {
    try {
      const res = await fetch(`${API_BASE}/control`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode, pin })
      });

      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.error || result.message || 'Failed to queue command');
      }

      setDeviceState(prev => ({
        ...prev,
        pendingCommand: {
          id: result.command_id,
          mode,
          timestamp: new Date().toISOString()
        }
      }));

      addToast(`Command sent: ${mode}. Awaiting ESP32 acknowledgement...`, 'info');
      return { success: true, ...result };
    } catch (err) {
      addToast(err.message, 'error');
      return { success: false, error: err.message };
    }
  };

  const value = {
    ...deviceState,
    wsConnected,
    events,
    totalMotionEvents,
    loading,
    toasts,
    addToast,
    removeToast,
    sendControlCommand,
    refreshStatus: fetchStatus,
    refreshHistory: fetchHistory
  };

  return (
    <DeviceContext.Provider value={value}>
      {children}
    </DeviceContext.Provider>
  );
}

export function useDevice() {
  const ctx = useContext(DeviceContext);
  if (!ctx) throw new Error('useDevice must be used within DeviceProvider');
  return ctx;
}
