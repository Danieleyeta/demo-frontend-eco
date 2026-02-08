import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, XCircle, Circle, Loader, ShieldCheck } from 'lucide-react';
import type { ValidationCheck } from '../../types';

interface ValidationChecksProps {
  validations: ValidationCheck[];
}

const defaultValidations: ValidationCheck[] = [
  { id: 'customerDebited', label: 'Customer Debited?', status: null },
  { id: 'noPriorReversal', label: 'No Prior Reversal?', status: null },
  { id: 'sameDayTx', label: 'Same Day TX?', status: null },
  { id: 'original0200', label: '0200 Exists?', status: null },
  { id: 'ourCustomer', label: 'Our Customer?', status: null },
  { id: 'notTransfer', label: 'Not Transfer?', status: null },
];

const ValidationChecks: React.FC<ValidationChecksProps> = ({ validations }) => {
  const displayValidations = validations.length > 0 ? validations : defaultValidations;

  const getStatusIcon = (status: ValidationCheck['status']) => {
    switch (status) {
      case 'passed':
        return <CheckCircle className="w-4 h-4 text-ecobank-accent" />;
      case 'failed':
        return <XCircle className="w-4 h-4 text-ecobank-red" />;
      case 'checking':
        return <Loader className="w-4 h-4 text-ecobank-blue animate-spin" />;
      default:
        return <Circle className="w-4 h-4 text-gray-500" />;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-ecobank-card/80 backdrop-blur-lg rounded-2xl p-5 shadow-xl border border-white/10"
    >
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <ShieldCheck className="w-5 h-5 text-ecobank-accent" />
        <h3 className="text-lg font-semibold text-white">Validation Checks</h3>
      </div>

      {/* Checks Grid */}
      <div className="grid grid-cols-2 gap-3">
        {displayValidations.map((check, index) => (
          <motion.div
            key={check.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className={`flex items-center gap-2 p-3 rounded-xl transition-all ${
              check.status === 'passed' ? 'bg-ecobank-accent/10 border border-ecobank-accent/30' :
              check.status === 'failed' ? 'bg-ecobank-red/10 border border-ecobank-red/30' :
              check.status === 'checking' ? 'bg-ecobank-blue/10 border border-ecobank-blue/30' :
              'bg-ecobank-dark/30 border border-transparent'
            }`}
          >
            {getStatusIcon(check.status)}
            <span className={`text-sm ${
              check.status === 'passed' ? 'text-ecobank-accent' :
              check.status === 'failed' ? 'text-ecobank-red' :
              check.status === 'checking' ? 'text-ecobank-blue' :
              'text-gray-400'
            }`}>
              {check.label}
            </span>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

export default ValidationChecks;
