import React from 'react';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Radio } from 'lucide-react';
import type { ChannelsMap } from '../../types';

interface ChannelBreakdownProps {
  channels: ChannelsMap | null;
}

const COLORS = ['#2e86ab', '#00a878', '#f57c00', '#ef5350'];
const CHANNEL_LABELS: Record<string, string> = {
  atm: 'ATM',
  mobile: 'Mobile',
  web: 'Web',
  pos: 'POS',
};

const ChannelBreakdown: React.FC<ChannelBreakdownProps> = ({ channels }) => {
  const entries = channels
    ? Object.entries(channels).map(([key, ch]) => ({
        name: CHANNEL_LABELS[key] || key,
        value: ch.totalCount,
        amount: ch.totalAmount,
        successRate: ch.successRate,
        avgTime: ch.averageTimeMs,
      }))
    : [];

  const hasData = entries.some(e => e.value > 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-ecobank-card/80 backdrop-blur-lg rounded-2xl p-5 shadow-xl border border-white/10"
    >
      <div className="flex items-center gap-2 mb-4">
        <Radio className="w-5 h-5 text-ecobank-blue" />
        <h3 className="text-sm font-semibold text-white">Channel Breakdown</h3>
      </div>

      <div className="flex items-center gap-4">
        {/* Pie chart */}
        <div className="w-[140px] h-[140px] shrink-0">
          {hasData ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={entries.filter(e => e.value > 0)}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={65}
                  dataKey="value"
                  paddingAngle={3}
                  strokeWidth={0}
                >
                  {entries.filter(e => e.value > 0).map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#132f4c',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-500 text-xs">
              No data
            </div>
          )}
        </div>

        {/* Legend */}
        <div className="flex-1 space-y-2.5">
          {entries.map((entry, i) => (
            <div key={entry.name} className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                <span className="text-xs text-gray-300">{entry.name}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-gray-400">{entry.value} txn</span>
                <span className="text-xs font-semibold text-white">
                  ₦{entry.amount.toLocaleString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

export default ChannelBreakdown;
