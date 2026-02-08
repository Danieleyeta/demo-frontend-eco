import React from 'react';
import { motion } from 'framer-motion';
import { Clock, XCircle, CheckCircle } from 'lucide-react';

interface StatsPanelProps {
  elapsed: number;
  failed: number;
  refunded: number;
}

const StatsPanel: React.FC<StatsPanelProps> = ({ elapsed, failed, refunded }) => {
  const formatElapsed = (seconds: number) => {
    return seconds.toFixed(1) + 's';
  };

  const stats = [
    {
      label: 'Elapsed',
      value: formatElapsed(elapsed),
      icon: Clock,
      color: 'text-ecobank-blue',
      bgColor: 'bg-ecobank-blue/10',
    },
    {
      label: 'Failed',
      value: failed.toString(),
      icon: XCircle,
      color: 'text-ecobank-red',
      bgColor: 'bg-ecobank-red/10',
    },
    {
      label: 'Refunded',
      value: refunded.toString(),
      icon: CheckCircle,
      color: 'text-ecobank-accent',
      bgColor: 'bg-ecobank-accent/10',
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.2 }}
      className="bg-ecobank-card/80 backdrop-blur-lg rounded-2xl p-5 shadow-xl border border-white/10"
    >
      <div className="space-y-4">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`${stat.bgColor} rounded-xl p-4 flex items-center justify-between`}
          >
            <div className="flex items-center gap-3">
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
              <span className="text-gray-300 text-sm">{stat.label}</span>
            </div>
            <motion.span
              key={stat.value}
              initial={{ scale: 1.2 }}
              animate={{ scale: 1 }}
              className={`text-2xl font-bold ${stat.color}`}
            >
              {stat.value}
            </motion.span>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

export default StatsPanel;
