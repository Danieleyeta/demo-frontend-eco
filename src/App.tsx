import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Sidebar from './components/Sidebar/Sidebar';
import PeriodFilter from './components/PeriodFilter/PeriodFilter';
import DashboardPage from './pages/DashboardPage';
import TransactionsPage from './pages/TransactionsPage';
import AgentsPage from './pages/AgentsPage';
import DemoPage from './pages/DemoPage';
import InitiateReversalPage from './pages/InitiateReversalPage';
import TransactionDetailPage from './pages/TransactionDetailPage';
import { useMetrics } from './hooks/useMetrics';
import { Loader, RefreshCw } from 'lucide-react';

const PAGE_TITLES: Record<string, string> = {
  '/': 'Dashboard',
  '/transactions': 'Transactions',
  '/initiate': 'Initiate Reversal',
  '/agents': 'AI Agents',
  '/demo': 'Live Demo',
};

function AppContent() {
  const location = useLocation();
  const {
    dashboard,
    timeSeries,
    performance,
    sla,
    agents,
    channels,
    recent,
    health,
    initialLoading,
    refreshing,
    error,
    period,
    setPeriod,
    refresh,
  } = useMetrics(30000);

  const pageTitle = PAGE_TITLES[location.pathname] || (location.pathname.startsWith('/transactions/') ? 'Transaction Detail' : 'Dashboard');
  const showPeriodFilter = location.pathname !== '/demo' && location.pathname !== '/initiate' && !location.pathname.startsWith('/transactions/');

  return (
    <div className="min-h-screen bg-gradient-to-br from-ecobank-dark to-slate-900 text-white flex">
      {/* Sidebar */}
      <Sidebar health={health} onRefresh={refresh} />

      {/* Main area */}
      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
        {/* Top bar */}
        <header className="shrink-0 px-6 py-4 border-b border-white/10 bg-ecobank-dark/40 backdrop-blur-lg">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-white">{pageTitle}</h2>
              {dashboard?.generatedAt && (
                <p className="text-xs text-gray-400 mt-0.5">
                  Last updated: {new Date(dashboard.generatedAt).toLocaleTimeString()}
                </p>
              )}
            </div>
            <div className="flex items-center gap-4">
              {showPeriodFilter && (
                <PeriodFilter period={period} setPeriod={setPeriod} />
              )}
              {initialLoading && (
                <Loader className="w-4 h-4 text-ecobank-blue animate-spin" />
              )}
              {refreshing && !initialLoading && (
                <RefreshCw className="w-4 h-4 text-gray-400 animate-spin" />
              )}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6">
          {error && !dashboard && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-ecobank-red/10 border border-ecobank-red/30 rounded-xl p-4 mb-4 text-sm text-ecobank-red"
            >
              {error}. Data will refresh automatically when the backend is available.
            </motion.div>
          )}

          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <Routes location={location}>
                <Route
                  path="/"
                  element={
                    <DashboardPage
                      dashboard={dashboard}
                      timeSeries={timeSeries}
                      sla={sla}
                      channels={channels}
                      agents={agents}
                      recent={recent}
                      loading={initialLoading}
                    />
                  }
                />
                <Route
                  path="/transactions"
                  element={
                    <TransactionsPage
                      transactions={recent}
                      performance={performance}
                      loading={initialLoading}
                    />
                  }
                />
                <Route
                  path="/agents"
                  element={<AgentsPage agents={agents} loading={initialLoading} />}
                />
                <Route path="/initiate" element={<InitiateReversalPage />} />
                <Route path="/transactions/:id" element={<TransactionDetailPage />} />
                <Route path="/demo" element={<DemoPage />} />
              </Routes>
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
