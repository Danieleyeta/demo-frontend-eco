import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight, ArrowDownRight,
  CheckCircle2, XCircle, Clock, Banknote, Activity, ShieldCheck
} from 'lucide-react';
import type { DashboardData } from '../../types';

interface KPICardsProps {
  data: DashboardData | null;
}

const KPICards: React.FC<KPICardsProps> = ({ data }) => {
  const cards = [
    {
      label: 'Total Processed',
      value: data?.totalProcessed ?? 0,
      icon: Activity,
      color: 'text-ecobank-blue',
      bgColor: 'bg-ecobank-blue/10',
      borderColor: 'border-ecobank-blue/30',
    },
    {
      label: 'Approved',
      value: data?.totalApproved ?? 0,
      icon: CheckCircle2,
      color: 'text-ecobank-accent',
      bgColor: 'bg-ecobank-accent/10',
      borderColor: 'border-ecobank-accent/30',
      trend: data && data.totalProcessed > 0
        ? ((data.totalApproved / data.totalProcessed) * 100).toFixed(0) + '%'
        : undefined,
      trendUp: true,
    },
    {
      label: 'Rejected / Failed',
      value: (data?.totalRejected ?? 0) + (data?.totalFailed ?? 0),
      icon: XCircle,
      color: 'text-ecobank-red',
      bgColor: 'bg-ecobank-red/10',
      borderColor: 'border-ecobank-red/30',
      trend: data && data.totalProcessed > 0
        ? (((data.totalRejected + data.totalFailed) / data.totalProcessed) * 100).toFixed(0) + '%'
        : undefined,
      trendUp: false,
    },
    {
      label: 'Amount Reversed',
      value: `₦${(data?.totalAmountReversed ?? 0).toLocaleString()}`,
      icon: Banknote,
      color: 'text-ecobank-accent',
      bgColor: 'bg-ecobank-accent/10',
      borderColor: 'border-ecobank-accent/30',
      isString: true,
    },
    {
      label: 'Avg Processing',
      value: data?.performance
        ? (data.performance.averageProcessingTimeMs / 1000).toFixed(1) + 's'
        : '0s',
      icon: Clock,
      color: 'text-ecobank-orange',
      bgColor: 'bg-ecobank-orange/10',
      borderColor: 'border-ecobank-orange/30',
      isString: true,
    },
    {
      label: 'SLA Compliance',
      value: data?.sla ? data.sla.slaCompliancePercent + '%' : '0%',
      icon: ShieldCheck,
      color: data?.sla && data.sla.slaCompliancePercent >= 95 ? 'text-ecobank-accent' : 'text-ecobank-orange',
      bgColor: data?.sla && data.sla.slaCompliancePercent >= 95 ? 'bg-ecobank-accent/10' : 'bg-ecobank-orange/10',
      borderColor: data?.sla && data.sla.slaCompliancePercent >= 95 ? 'border-ecobank-accent/30' : 'border-ecobank-orange/30',
      isString: true,
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
      {cards.map((card, i) => (
        <motion.div
          key={card.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
          className={`${card.bgColor} border ${card.borderColor} rounded-2xl p-4 backdrop-blur-lg`}
        >
          <div className="flex items-center justify-between mb-3">
            <card.icon className={`w-5 h-5 ${card.color}`} />
            {card.trend && (
              <div className={`flex items-center gap-0.5 text-xs ${card.trendUp ? 'text-ecobank-accent' : 'text-ecobank-red'}`}>
                {card.trendUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                {card.trend}
              </div>
            )}
          </div>
          <div className={`text-2xl font-bold ${card.color} mb-1`}>
            {card.isString ? card.value : card.value.toLocaleString()}
          </div>
          <div className="text-xs text-gray-400">{card.label}</div>
        </motion.div>
      ))}
    </div>
  );
};

export default KPICards;
