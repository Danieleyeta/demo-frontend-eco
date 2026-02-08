import React from 'react';
import { motion } from 'framer-motion';
import { User, Phone, CreditCard, Wallet, Clock, CheckCircle, XCircle, Loader } from 'lucide-react';
import type { Customer, Transaction } from '../../types';

interface CustomerCardProps {
  customer: Customer;
  transaction: Transaction;
  status: string;
}

const CustomerCard: React.FC<CustomerCardProps> = ({ customer, transaction, status }) => {
  const getStatusDisplay = () => {
    switch (status) {
      case 'running':
        return { icon: Loader, text: 'Processing', color: 'text-ecobank-blue', animate: true };
      case 'completed':
        return { icon: CheckCircle, text: 'Refunded', color: 'text-ecobank-accent' };
      case 'failed':
        return { icon: XCircle, text: 'Failed', color: 'text-ecobank-red' };
      default:
        return { icon: Clock, text: 'Waiting', color: 'text-gray-400' };
    }
  };

  const statusDisplay = getStatusDisplay();
  const StatusIcon = statusDisplay.icon;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-ecobank-card/80 backdrop-blur-lg rounded-2xl p-5 shadow-xl border border-white/10"
    >
      {/* Avatar & Name */}
      <div className="flex flex-col items-center mb-6">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
          className="w-20 h-20 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center mb-3 shadow-lg"
        >
          <User className="w-10 h-10 text-white" />
        </motion.div>
        <h2 className="text-lg font-semibold text-white">{customer.name}</h2>
      </div>

      {/* Details */}
      <div className="space-y-3">
        <div className="flex items-center gap-3 text-sm">
          <Phone className="w-4 h-4 text-gray-400" />
          <span className="text-gray-300">{customer.phone}</span>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <CreditCard className="w-4 h-4 text-gray-400" />
          <span className="text-gray-300">{customer.maskedPAN}</span>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <Wallet className="w-4 h-4 text-gray-400" />
          <span className="text-gray-300">{customer.accountType}</span>
        </div>
      </div>

      {/* Transaction Box */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mt-6 bg-ecobank-dark/50 rounded-xl p-4"
      >
        <div className="text-xs text-gray-400 mb-1">{transaction.channel} Withdrawal</div>
        <div className="text-3xl font-bold text-white mb-3">
          &#8358;{transaction.amount.toLocaleString()}
        </div>

        {/* Status */}
        <div className={`flex items-center gap-2 ${statusDisplay.color}`}>
          <StatusIcon className={`w-4 h-4 ${statusDisplay.animate ? 'animate-spin' : ''}`} />
          <span className="text-sm font-medium">{statusDisplay.text}</span>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default CustomerCard;
