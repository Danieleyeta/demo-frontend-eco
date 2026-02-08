import React from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck } from 'lucide-react';
import type { SLAMetrics } from '../../types';

interface SLAGaugeProps {
  sla: SLAMetrics | null;
}

const SLAGauge: React.FC<SLAGaugeProps> = ({ sla }) => {
  const compliance = sla?.slaCompliancePercent ?? 0;
  const circumference = 2 * Math.PI * 54;
  const offset = circumference - (compliance / 100) * circumference;
  const strokeColor = compliance >= 95 ? '#00a878' : compliance >= 80 ? '#f57c00' : '#ef5350';

  const breakdown = [
    { label: '< 1 min', value: sla?.under1Minute ?? 0, color: 'text-ecobank-accent' },
    { label: '< 5 min', value: sla?.under5Minutes ?? 0, color: 'text-ecobank-blue' },
    { label: '< 15 min', value: sla?.under15Minutes ?? 0, color: 'text-ecobank-orange' },
    { label: '> 15 min', value: sla?.over15Minutes ?? 0, color: 'text-ecobank-red' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-ecobank-card/80 backdrop-blur-lg rounded-2xl p-5 shadow-xl border border-white/10"
    >
      <div className="flex items-center gap-2 mb-4">
        <ShieldCheck className="w-5 h-5 text-ecobank-accent" />
        <h3 className="text-sm font-semibold text-white">SLA Compliance</h3>
        <span className="text-xs text-gray-400 ml-auto">Target: {sla?.targetTimeMinutes ?? 15} min</span>
      </div>

      <div className="flex items-center gap-6">
        {/* Gauge ring */}
        <div className="relative w-[130px] h-[130px] shrink-0">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="54" fill="none" stroke="#1e3a5f" strokeWidth="8" />
            <motion.circle
              cx="60" cy="60" r="54"
              fill="none"
              stroke={strokeColor}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: offset }}
              transition={{ duration: 1.5, ease: 'easeOut' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold text-white">{compliance}%</span>
            <span className="text-[10px] text-gray-400">Compliance</span>
          </div>
        </div>

        {/* Breakdown */}
        <div className="flex-1 space-y-2">
          {breakdown.map((item) => (
            <div key={item.label} className="flex items-center justify-between">
              <span className="text-xs text-gray-400">{item.label}</span>
              <span className={`text-sm font-semibold ${item.color}`}>{item.value}</span>
            </div>
          ))}
          <div className="border-t border-white/10 pt-2 flex items-center justify-between">
            <span className="text-xs text-gray-400">Within SLA</span>
            <span className="text-sm font-semibold text-ecobank-accent">{sla?.withinSLA ?? 0}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400">Outside SLA</span>
            <span className="text-sm font-semibold text-ecobank-red">{sla?.outsideSLA ?? 0}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default SLAGauge;
