import React from 'react';
import { Calendar } from 'lucide-react';
import type { Period } from '../../types';

interface PeriodFilterProps {
  period: Period;
  setPeriod: (p: Period) => void;
}

const periods: { id: Period; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: 'week', label: '7 Days' },
  { id: 'month', label: '30 Days' },
  { id: 'all', label: 'All Time' },
];

const PeriodFilter: React.FC<PeriodFilterProps> = ({ period, setPeriod }) => {
  return (
    <div className="flex items-center gap-2">
      <Calendar className="w-4 h-4 text-gray-400" />
      <div className="flex bg-ecobank-dark/50 rounded-xl p-1">
        {periods.map(({ id, label }) => (
          <button
            key={id}
            onClick={() => setPeriod(id)}
            className={`px-3 py-1.5 rounded-lg text-sm transition-all ${
              period === id
                ? 'bg-ecobank-blue text-white'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default PeriodFilter;
