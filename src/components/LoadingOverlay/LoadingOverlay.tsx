import React from 'react';
import { motion } from 'framer-motion';
import { Loader } from 'lucide-react';

interface LoadingOverlayProps {
  loading: boolean;
  message?: string;
  children: React.ReactNode;
}

const LoadingOverlay: React.FC<LoadingOverlayProps> = ({ loading, message, children }) => {
  return (
    <div className="relative">
      {children}
      {loading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-ecobank-dark/60 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center z-20"
        >
          <Loader className="w-8 h-8 text-ecobank-blue animate-spin mb-3" />
          <span className="text-sm text-gray-300">{message || 'Loading...'}</span>
        </motion.div>
      )}
    </div>
  );
};

export default LoadingOverlay;
