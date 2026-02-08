import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CreditCard, Smartphone, Globe, CheckCircle, Loader, XCircle } from 'lucide-react';
import type { Channel } from '../../types';

interface ATMSimulatorProps {
  status: string;
  channel: Channel;
  amount: number;
}

const ATMSimulator: React.FC<ATMSimulatorProps> = ({ status, channel, amount }) => {
  const getScreenContent = () => {
    switch (status) {
      case 'running':
        return (
          <motion.div
            key="running"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-center"
          >
            <Loader className="w-8 h-8 text-ecobank-blue animate-spin mx-auto mb-2" />
            <div className="text-sm text-ecobank-blue">Processing...</div>
          </motion.div>
        );
      case 'completed':
        return (
          <motion.div
            key="completed"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ opacity: 0 }}
            className="text-center"
          >
            <CheckCircle className="w-10 h-10 text-ecobank-accent mx-auto mb-2" />
            <div className="text-sm text-ecobank-accent font-medium">Refunded!</div>
            <div className="text-lg text-white font-bold">&#8358;{amount.toLocaleString()}</div>
          </motion.div>
        );
      case 'failed':
        return (
          <motion.div
            key="failed"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ opacity: 0 }}
            className="text-center"
          >
            <XCircle className="w-10 h-10 text-ecobank-red mx-auto mb-2" />
            <div className="text-sm text-ecobank-red font-medium">Failed</div>
          </motion.div>
        );
      default:
        return (
          <motion.div
            key="idle"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="text-center"
          >
            {channel === 'Mobile' ? (
              <Smartphone className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            ) : channel === 'Web' ? (
              <Globe className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            ) : (
              <CreditCard className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            )}
            <div className="text-sm text-gray-400">
              {channel === 'ATM' ? 'Insert Card to Begin' : channel === 'Mobile' ? 'Tap to Start' : 'Click to Begin'}
            </div>
          </motion.div>
        );
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-ecobank-card/80 backdrop-blur-lg rounded-2xl p-4 shadow-xl border border-white/10"
    >
      {/* ATM Machine Frame */}
      <div className="bg-gradient-to-b from-gray-800 to-gray-900 rounded-xl p-4 border-2 border-gray-700">
        {/* Bank Logo */}
        <div className="bg-ecobank-blue text-white text-center py-2 rounded-lg mb-3 font-bold text-sm">
          ECOBANK
        </div>

        {/* Screen */}
        <div className="bg-gray-900 rounded-lg p-6 min-h-[120px] flex items-center justify-center border border-gray-700">
          <AnimatePresence mode="wait">
            {getScreenContent()}
          </AnimatePresence>
        </div>

        {/* Card Slot */}
        <div className="mt-4 flex justify-center">
          <div className="w-20 h-2 bg-gray-700 rounded-full" />
        </div>

        {/* Keypad Representation */}
        <div className="grid grid-cols-3 gap-1 mt-4">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, '*', 0, '#'].map((key) => (
            <div
              key={key}
              className="bg-gray-700 h-6 rounded flex items-center justify-center text-xs text-gray-400"
            >
              {key}
            </div>
          ))}
        </div>
      </div>

      {/* Status Label */}
      <div className="flex items-center justify-center gap-2 mt-3">
        <div className={`w-2 h-2 rounded-full ${
          status === 'running' ? 'bg-ecobank-blue animate-pulse' :
          status === 'completed' ? 'bg-ecobank-accent' :
          status === 'failed' ? 'bg-ecobank-red' :
          'bg-gray-500'
        }`} />
        <span className="text-sm text-gray-400">
          {status === 'idle' ? 'Waiting' : status.charAt(0).toUpperCase() + status.slice(1)}
        </span>
      </div>
    </motion.div>
  );
};

export default ATMSimulator;
