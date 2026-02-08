import React from 'react';
import { motion } from 'framer-motion';
import { Activity } from 'lucide-react';
import type { HealthData } from '../../types';

interface HealthPulseProps {
  health: HealthData | null;
}

const HealthPulse: React.FC<HealthPulseProps> = ({ health }) => {
  const isHealthy = health?.status === 'Healthy';
  const color = isHealthy ? 'bg-ecobank-accent' : 'bg-ecobank-red';
  const textColor = isHealthy ? 'text-ecobank-accent' : 'text-ecobank-red';

  return (
    <div className="flex items-center gap-3 px-4 py-2 bg-ecobank-dark/50 rounded-xl">
      <div className="relative flex items-center justify-center">
        {/* Outer pulse ring */}
        <motion.div
          animate={isHealthy ? {
            scale: [1, 1.8, 1],
            opacity: [0.6, 0, 0.6],
          } : {}}
          transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
          className={`absolute w-4 h-4 rounded-full ${color}/40`}
        />
        {/* Inner pulse ring */}
        <motion.div
          animate={isHealthy ? {
            scale: [1, 1.4, 1],
            opacity: [0.8, 0.2, 0.8],
          } : {}}
          transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut', delay: 0.3 }}
          className={`absolute w-3 h-3 rounded-full ${color}/60`}
        />
        {/* Core dot */}
        <div className={`w-2.5 h-2.5 rounded-full ${color} relative z-10`} />
      </div>

      <Activity className={`w-4 h-4 ${textColor}`} />
      <div className="flex flex-col">
        <span className={`text-xs font-semibold ${textColor}`}>
          {health ? health.status.toUpperCase() : 'CONNECTING...'}
        </span>
        {health && (
          <span className="text-[10px] text-gray-500">
            {health.todayStats.totalProcessed} processed | {health.todayStats.slaCompliance} SLA
          </span>
        )}
      </div>
    </div>
  );
};

export default HealthPulse;
