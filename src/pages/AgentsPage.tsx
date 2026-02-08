import React from 'react';
import { motion } from 'framer-motion';
import AgentPerformance from '../components/AgentPerformance/AgentPerformance';
import LoadingOverlay from '../components/LoadingOverlay/LoadingOverlay';
import type { AgentMetrics } from '../types';
import { Bot, CheckCircle, Zap, Clock } from 'lucide-react';

interface AgentsPageProps {
  agents: AgentMetrics[] | null;
  loading?: boolean;
}

const AgentsPage: React.FC<AgentsPageProps> = ({ agents, loading = false }) => {
  const isInitialLoad = loading && !agents;
  const totalExecutions = (agents ?? []).reduce((sum, a) => sum + a.totalExecutions, 0);
  const avgSuccessRate = agents && agents.length > 0
    ? (agents.reduce((sum, a) => sum + a.successRate, 0) / agents.length).toFixed(1)
    : '0';
  const avgTime = agents && agents.length > 0
    ? (agents.reduce((sum, a) => sum + a.averageExecutionTimeMs, 0) / agents.length / 1000).toFixed(1)
    : '0';

  const summaryStats = [
    { label: 'Total Agents', value: (agents ?? []).length.toString(), icon: Bot, color: 'text-ecobank-blue', bg: 'bg-ecobank-blue/10' },
    { label: 'Total Executions', value: totalExecutions.toString(), icon: Zap, color: 'text-ecobank-accent', bg: 'bg-ecobank-accent/10' },
    { label: 'Avg Success Rate', value: avgSuccessRate + '%', icon: CheckCircle, color: 'text-ecobank-accent', bg: 'bg-ecobank-accent/10' },
    { label: 'Avg Response Time', value: avgTime + 's', icon: Clock, color: 'text-ecobank-orange', bg: 'bg-ecobank-orange/10' },
  ];

  return (
    <LoadingOverlay loading={isInitialLoad} message="Loading agent metrics...">
      <div className="space-y-4">
        {/* Summary bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {summaryStats.map((stat, i) => (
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

        {/* Detailed agent cards */}
        <AgentPerformance agents={agents} detailed />
      </div>
    </LoadingOverlay>
  );
};

export default AgentsPage;
