import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { DeviceProvider } from './contexts/DeviceContext';
import Layout from './components/Layout';
import Overview from './pages/Overview';
import LiveMonitoring from './pages/LiveMonitoring';
import LightControl from './pages/LightControl';
import EnergyMonitoring from './pages/EnergyMonitoring';
import EventHistory from './pages/EventHistory';
import DeviceStatus from './pages/DeviceStatus';
import Settings from './pages/Settings';

export default function App() {
  return (
    <DeviceProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Overview />} />
            <Route path="/monitoring" element={<LiveMonitoring />} />
            <Route path="/control" element={<LightControl />} />
            <Route path="/energy" element={<EnergyMonitoring />} />
            <Route path="/history" element={<EventHistory />} />
            <Route path="/device" element={<DeviceStatus />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </DeviceProvider>
  );
}
