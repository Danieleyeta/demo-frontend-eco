import React from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend
} from 'recharts';
import { TrendingUp } from 'lucide-react';
import type { TimeSeriesData } from '../../types';

interface TimeSeriesChartProps {
  data: TimeSeriesData | null;
}

const TimeSeriesChart: React.FC<TimeSeriesChartProps> = ({ data }) => {
  const chartData = (data?.data ?? []).map((point) => ({
    ...point,
    time: new Date(point.timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }),
    amountK: point.amountReversed / 1000,
    avgTimeSec: point.averageTimeMs / 1000,
  }));

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-ecobank-card/80 backdrop-blur-lg rounded-2xl p-5 shadow-xl border border-white/10"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-ecobank-accent" />
          <h3 className="text-sm font-semibold text-white">Transaction Volume (24h)</h3>
        </div>
      </div>

      <div className="h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="colorApproved" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#00a878" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#00a878" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorRejected" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef5350" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#ef5350" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorProcessed" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2e86ab" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#2e86ab" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e3a5f" />
            <XAxis
              dataKey="time"
              tick={{ fill: '#64748b', fontSize: 11 }}
              axisLine={{ stroke: '#1e3a5f' }}
              tickLine={false}
              interval="preserveStartEnd"
            />
            <YAxis
              tick={{ fill: '#64748b', fontSize: 11 }}
              axisLine={{ stroke: '#1e3a5f' }}
              tickLine={false}
              allowDecimals={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#132f4c',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '12px',
                color: '#fff',
                fontSize: '12px',
              }}
              labelStyle={{ color: '#94a3b8' }}
            />
            <Legend
              wrapperStyle={{ fontSize: '11px', color: '#94a3b8' }}
            />
            <Area
              type="monotone"
              dataKey="processed"
              name="Processed"
              stroke="#2e86ab"
              fill="url(#colorProcessed)"
              strokeWidth={2}
            />
            <Area
              type="monotone"
              dataKey="approved"
              name="Approved"
              stroke="#00a878"
              fill="url(#colorApproved)"
              strokeWidth={2}
            />
            <Area
              type="monotone"
              dataKey="rejected"
              name="Rejected"
              stroke="#ef5350"
              fill="url(#colorRejected)"
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
};

export default TimeSeriesChart;
