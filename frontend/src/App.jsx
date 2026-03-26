import { useState, useEffect, useCallback } from 'react';
import { api } from './utils/api';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import SessionsPage from './pages/Sessions';
import SettingsPage from './pages/Settings';
import POPIAPanel from './pages/POPIAPanel';

const PAGES = {
  overview: 'overview',
  sessions: 'sessions',
  settings: 'settings',
  popia: 'popia',
};

export default function App() {
  const [page, setPage] = useState(PAGES.overview);
  const [systemStatus, setSystemStatus] = useState('connecting');
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [useDemoData, setUseDemoData] = useState(false);

  // Demo data for when backend isn't running
  const demoOverview = {
    stats: {
      total_sessions: 247,
      avg_entropy: 0.42,
      avg_velocity: 312.5,
      avg_dwell: 24.8,
      avg_scroll: 0.58,
      total_rage_clicks: 89,
      total_dead_clicks: 156,
    },
    phenotypes: [
      { phenotype: 'the_scholar', count: 62, avg_confidence: 0.82 },
      { phenotype: 'the_furious', count: 34, avg_confidence: 0.78 },
      { phenotype: 'the_window_shopper', count: 51, avg_confidence: 0.71 },
      { phenotype: 'the_lost', count: 28, avg_confidence: 0.66 },
      { phenotype: 'the_converter', count: 41, avg_confidence: 0.85 },
      { phenotype: 'the_explorer', count: 31, avg_confidence: 0.58 },
    ],
    timeline: Array.from({ length: 24 }, (_, i) => ({
      hour: String(i).padStart(2, '0'),
      count: Math.floor(Math.random() * 80 + 10),
      avg_entropy: Math.random() * 0.6 + 0.2,
      avg_velocity: Math.random() * 400 + 100,
    })),
  };

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const data = await api.getOverview();
      setOverview(data);
      setSystemStatus('active');
      setUseDemoData(false);
      setError(null);
    } catch (err) {
      console.log('Backend not available, using demo data');
      setOverview(demoOverview);
      setSystemStatus('demo');
      setUseDemoData(true);
      setError(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  // Auto-refresh every 10s
  useEffect(() => {
    if (useDemoData) return;
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, [fetchData, useDemoData]);

  const renderPage = () => {
    switch (page) {
      case PAGES.sessions:
        return <SessionsPage demo={useDemoData} />;
      case PAGES.settings:
        return <SettingsPage />;
      case PAGES.popia:
        return <POPIAPanel demo={useDemoData} />;
      default:
        return <Dashboard data={overview} loading={loading} demo={useDemoData} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-px-bg hex-bg">
      <Sidebar
        currentPage={page}
        onNavigate={setPage}
        systemStatus={systemStatus}
      />
      <main className="flex-1 ml-64 p-6 overflow-auto">
        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-900/30 border border-red-500/30 text-red-300 text-sm">
            {error}
          </div>
        )}
        {useDemoData && (
          <div className="mb-4 p-3 rounded-lg bg-amber-900/20 border border-amber-500/20 text-amber-300 text-sm font-mono">
            ⚡ DEMO MODE — Backend not detected. Showing sample data.
            Start the backend with <code className="bg-black/30 px-1.5 py-0.5 rounded">python app.py</code> for live data.
          </div>
        )}
        {renderPage()}
      </main>
    </div>
  );
}
