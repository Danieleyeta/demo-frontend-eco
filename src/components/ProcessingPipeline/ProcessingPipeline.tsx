import React from 'react';
import { motion } from 'framer-motion';
import {
  Search, FileText, CheckSquare, RotateCcw,
  ShieldCheck, RefreshCw, Bell, Bot
} from 'lucide-react';
import type { PipelineStep } from '../../types';

interface ProcessingPipelineProps {
  steps: PipelineStep[];
  currentStep: number;
}

const iconMap: Record<string, React.ElementType> = {
  'Detect 0420': Search,
  'Extract Data': FileText,
  'Check Debit': CheckSquare,
  'Check Reversal': RotateCcw,
  'Validate Rules': ShieldCheck,
  'Refund': RefreshCw,
  'Notify': Bell,
};

const ProcessingPipeline: React.FC<ProcessingPipelineProps> = ({ steps, currentStep }) => {
  const defaultSteps: PipelineStep[] = [
    { id: 1, name: 'Detect 0420', icon: 'Search', status: 'pending' },
    { id: 2, name: 'Extract Data', icon: 'FileText', status: 'pending' },
    { id: 3, name: 'Check Debit', icon: 'CheckSquare', status: 'pending' },
    { id: 4, name: 'Check Reversal', icon: 'RotateCcw', status: 'pending' },
    { id: 5, name: 'Validate Rules', icon: 'ShieldCheck', status: 'pending' },
    { id: 6, name: 'Refund', icon: 'RefreshCw', status: 'pending' },
    { id: 7, name: 'Notify', icon: 'Bell', status: 'pending' },
  ];

  const displaySteps = steps.length > 0 ? steps : defaultSteps;

  const getStatusStyles = (status: string, isActive: boolean) => {
    if (isActive) return 'bg-ecobank-blue border-ecobank-blue glow-processing';
    switch (status) {
      case 'success':
        return 'bg-ecobank-accent border-ecobank-accent glow-success';
      case 'failed':
        return 'bg-ecobank-red border-ecobank-red glow-error';
      case 'processing':
        return 'bg-ecobank-blue border-ecobank-blue glow-processing animate-pulse';
      default:
        return 'bg-ecobank-dark/50 border-gray-600';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-ecobank-card/80 backdrop-blur-lg rounded-2xl p-5 shadow-xl border border-white/10"
    >
      {/* Header */}
      <div className="flex items-center gap-2 mb-6">
        <Bot className="w-5 h-5 text-ecobank-accent" />
        <h3 className="text-lg font-semibold text-white">AI Processing Pipeline</h3>
      </div>

      {/* Pipeline Steps */}
      <div className="flex items-center justify-between gap-2">
        {displaySteps.map((step, index) => {
          const Icon = iconMap[step.name] || Search;
          const isActive = currentStep === step.id;
          const isCompleted = step.status === 'success';
          const isFailed = step.status === 'failed';

          return (
            <React.Fragment key={step.id}>
              {/* Step */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className="flex flex-col items-center"
              >
                <motion.div
                  animate={isActive ? { scale: [1, 1.1, 1] } : {}}
                  transition={{ repeat: isActive ? Infinity : 0, duration: 1 }}
                  className={`w-14 h-14 rounded-xl border-2 flex items-center justify-center transition-all duration-300 ${getStatusStyles(step.status, isActive)}`}
                >
                  <Icon className={`w-6 h-6 ${
                    isCompleted ? 'text-white' :
                    isFailed ? 'text-white' :
                    isActive ? 'text-white' : 'text-gray-400'
                  }`} />
                </motion.div>
                <span className={`text-xs mt-2 text-center max-w-[70px] ${
                  isActive ? 'text-ecobank-blue font-medium' :
                  isCompleted ? 'text-ecobank-accent' :
                  isFailed ? 'text-ecobank-red' : 'text-gray-400'
                }`}>
                  {step.name}
                </span>
              </motion.div>

              {/* Connector */}
              {index < displaySteps.length - 1 && (
                <div className="flex-1 h-0.5 bg-gray-700 relative mx-1">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{
                      width: step.status === 'success' ? '100%' :
                             step.status === 'processing' ? '50%' : '0%'
                    }}
                    className="absolute top-0 left-0 h-full bg-gradient-to-r from-ecobank-accent to-ecobank-blue"
                  />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </motion.div>
  );
};

export default ProcessingPipeline;
