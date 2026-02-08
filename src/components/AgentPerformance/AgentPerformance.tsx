import React from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Bot, CheckCircle, XCircle, Clock, Zap } from 'lucide-react';
import type { AgentMetrics } from '../../types';

interface AgentPerformanceProps {
  agents: AgentMetrics[] | null;
  detailed?: boolean;
}

const AGENT_COLORS: Record<string, string> = {
  IdentityResolutionAgent: '#8b5cf6',
  DebitVerificationAgent: '#2e86ab',
  RiskIntelligenceAgent: '#f57c00',
  DecisionAgent: '#00a878',
  ExecutionAgent: '#06b6d4',
};

const formatAgentName = (name: string): string => {
  return name.replace('Agent', '').replace(/([A-Z])/g, ' $1').trim();
};

const AgentPerformance: React.FC<AgentPerformanceProps> = ({ agents, detailed = false }) => {
  const chartData = (agents ?? []).map((agent) => ({
    name: formatAgentName(agent.agentName),
    avgTime: Math.round(agent.averageExecutionTimeMs),
    avgTimeSec: (agent.averageExecutionTimeMs / 1000).toFixed(1),
    executions: agent.totalExecutions,
    successRate: agent.successRate,
    color: AGENT_COLORS[agent.agentName] || '#64748b',
  }));

  if (!detailed) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-ecobank-card/80 backdrop-blur-lg rounded-2xl p-5 shadow-xl border border-white/10"
      >
        <div className="flex items-center gap-2 mb-4">
          <Bot className="w-5 h-5 text-ecobank-accent" />
          <h3 className="text-sm font-semibold text-white">Agent Response Times</h3>
        </div>

        <div className="h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} layout="vertical" margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e3a5f" horizontal={false} />
              <XAxis
                type="number"
                tick={{ fill: '#64748b', fontSize: 10 }}
                axisLine={{ stroke: '#1e3a5f' }}
                tickLine={false}
                tickFormatter={(v) => `${(v / 1000).toFixed(0)}s`}
              />
              <YAxis
                dataKey="name"
                type="category"
                tick={{ fill: '#94a3b8', fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                width={100}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#132f4c',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '12px',
                  color: '#fff',
                  fontSize: '12px',
                }}
                formatter={(value) => [`${(Number(value) / 1000).toFixed(2)}s`, 'Avg Time']}
              />
              <Bar dataKey="avgTime" radius={[0, 6, 6, 0]} barSize={20}>
                {chartData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>
    );
  }

  // Detailed view for the Agents page
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {(agents ?? []).map((agent, i) => (
        <motion.div
          key={agent.agentId}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.08 }}
          className="bg-ecobank-card/80 backdrop-blur-lg rounded-2xl p-5 shadow-xl border border-white/10"
        >
          {/* Agent header */}
          <div className="flex items-center gap-3 mb-4">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: (AGENT_COLORS[agent.agentName] || '#64748b') + '20' }}
            >
              <Bot className="w-5 h-5" style={{ color: AGENT_COLORS[agent.agentName] || '#64748b' }} />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white">{formatAgentName(agent.agentName)}</h4>
              <p className="text-[10px] text-gray-500 font-mono">{agent.agentId.slice(0, 20)}...</p>
            </div>
          </div>

          {/* Stats grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-ecobank-dark/40 rounded-xl p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <Zap className="w-3 h-3 text-ecobank-blue" />
                <span className="text-[10px] text-gray-400">Executions</span>
              </div>
              <span className="text-lg font-bold text-white">{agent.totalExecutions}</span>
            </div>
            <div className="bg-ecobank-dark/40 rounded-xl p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <CheckCircle className="w-3 h-3 text-ecobank-accent" />
                <span className="text-[10px] text-gray-400">Success Rate</span>
              </div>
              <span className="text-lg font-bold text-ecobank-accent">{agent.successRate}%</span>
            </div>
            <div className="bg-ecobank-dark/40 rounded-xl p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <Clock className="w-3 h-3 text-ecobank-orange" />
                <span className="text-[10px] text-gray-400">Avg Time</span>
              </div>
              <span className="text-lg font-bold text-ecobank-orange">
                {(agent.averageExecutionTimeMs / 1000).toFixed(1)}s
              </span>
            </div>
            <div className="bg-ecobank-dark/40 rounded-xl p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <XCircle className="w-3 h-3 text-ecobank-red" />
                <span className="text-[10px] text-gray-400">Failures</span>
              </div>
              <span className="text-lg font-bold text-white">{agent.failureCount}</span>
            </div>
          </div>

          {/* Timing bar */}
          <div className="mt-4">
            <div className="flex justify-between text-[10px] text-gray-400 mb-1">
              <span>Min: {(agent.minExecutionTimeMs / 1000).toFixed(1)}s</span>
              <span>Max: {(agent.maxExecutionTimeMs / 1000).toFixed(1)}s</span>
            </div>
            <div className="h-2 bg-ecobank-dark/50 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{
                  width: agent.maxExecutionTimeMs > 0
                    ? `${(agent.averageExecutionTimeMs / agent.maxExecutionTimeMs) * 100}%`
                    : '0%'
                }}
                transition={{ duration: 1, ease: 'easeOut' }}
                className="h-full rounded-full"
                style={{ backgroundColor: AGENT_COLORS[agent.agentName] || '#64748b' }}
              />
            </div>
          </div>

          {/* Last execution */}
          <div className="mt-3 text-[10px] text-gray-500">
            Last run: {new Date(agent.lastExecutedAt).toLocaleString()}
          </div>
        </motion.div>
      ))}
    </div>
  );
};

export default AgentPerformance;
