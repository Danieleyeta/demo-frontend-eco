import React from 'react';
import { motion } from 'framer-motion';
import TransactionsTable from '../components/TransactionsTable/TransactionsTable';
import LoadingOverlay from '../components/LoadingOverlay/LoadingOverlay';
import type { RecentTransaction, PerformanceMetrics } from '../types';
import { Clock, Zap, ListChecks, AlertCircle } from 'lucide-react';

interface TransactionsPageProps {
  transactions: RecentTransaction[] | null;
  performance: PerformanceMetrics | null;
  loading?: boolean;
}

const TransactionsPage: React.FC<TransactionsPageProps> = ({ transactions, performance, loading = false }) => {
  const isInitialLoad = loading && !transactions;

  const stats = [
    {
      label: 'Avg Processing',
      value: performance ? (performance.averageProcessingTimeMs / 1000).toFixed(1) + 's' : '—',
      icon: Clock,
      color: 'text-ecobank-blue',
      bg: 'bg-ecobank-blue/10',
    },
    {
      label: 'Throughput',
      value: performance ? performance.transactionsPerHour.toFixed(1) + '/hr' : '—',
      icon: Zap,
      color: 'text-ecobank-accent',
      bg: 'bg-ecobank-accent/10',
    },
    {
      label: 'Currently Processing',
      value: performance?.currentlyProcessing?.toString() ?? '0',
      icon: ListChecks,
      color: 'text-ecobank-orange',
      bg: 'bg-ecobank-orange/10',
    },
    {
      label: 'Queued for Review',
      value: performance?.queuedForReview?.toString() ?? '0',
      icon: AlertCircle,
      color: 'text-ecobank-red',
      bg: 'bg-ecobank-red/10',
    },
  ];

  return (
    <LoadingOverlay loading={isInitialLoad} message="Loading transactions...">
      <div className="space-y-4">
        {/* Performance summary bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className={`${stat.bg} rounded-2xl p-4 border border-white/5`}
            >
              <div className="flex items-center gap-2 mb-2">
                <stat.icon className={`w-4 h-4 ${stat.color}`} />
                <span className="text-xs text-gray-400">{stat.label}</span>
              </div>
              <span className={`text-xl font-bold ${stat.color}`}>{stat.value}</span>
            </motion.div>
          ))}
        </div>

        {/* Full transactions table */}
        <TransactionsTable transactions={transactions} />
      </div>
    </LoadingOverlay>
  );
};

export default TransactionsPage;
