import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  Film, SplitSquareHorizontal, GitBranch, Presentation,
  Smartphone, Globe, CreditCard, Play, RotateCcw
} from 'lucide-react';
import CustomerCard from '../components/CustomerCard/CustomerCard';
import ProcessingPipeline from '../components/ProcessingPipeline/ProcessingPipeline';
import ValidationChecks from '../components/ValidationChecks/ValidationChecks';
import ATMSimulator from '../components/ATMSimulator/ATMSimulator';
import LogsPanel from '../components/LogsPanel/LogsPanel';
import StatsPanel from '../components/StatsPanel/StatsPanel';
import { useDemo } from '../hooks/useDemo';
import type { ViewMode, Speed, Channel } from '../types';

const DemoPage: React.FC = () => {
  const [viewMode, setViewMode] = useState<ViewMode>('cinema');
  const [speed, setSpeed] = useState<Speed>('normal');
  const [channel, setChannel] = useState<Channel>('ATM');

  const {
    state,
    customer,
    transaction,
    startDemo,
    resetDemo,
    isRunning,
  } = useDemo({ speed, channel });

  const handleStart = useCallback(() => startDemo(), [startDemo]);
  const handleReset = useCallback(() => resetDemo(), [resetDemo]);

  const viewModes = [
    { id: 'cinema', icon: Film, label: 'Cinema' },
    { id: 'split', icon: SplitSquareHorizontal, label: 'Split' },
    { id: 'flow', icon: GitBranch, label: 'Flow' },
    { id: 'present', icon: Presentation, label: 'Present' },
  ];
  const speeds = [
    { id: 'slow', label: 'Slow' },
    { id: 'normal', label: 'Normal' },
    { id: 'fast', label: 'Fast' },
  ];
  const channels = [
    { id: 'ATM', icon: CreditCard, label: 'ATM' },
    { id: 'Mobile', icon: Smartphone, label: 'Mobile' },
    { id: 'Web', icon: Globe, label: 'Web' },
  ];

  return (
    <div className="space-y-4">
      {/* Demo Controls Bar */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-ecobank-card/60 backdrop-blur-lg rounded-2xl p-4 border border-white/10"
      >
        <div className="flex flex-wrap items-center gap-3">
          {/* View Mode */}
          <div className="flex bg-ecobank-dark/50 rounded-xl p-1">
            {viewModes.map(({ id, icon: Icon, label }) => (
              <button
                key={id}
                onClick={() => setViewMode(id as ViewMode)}
                className={`px-3 py-2 rounded-lg flex items-center gap-2 text-sm transition-all ${
                  viewMode === id
                    ? 'bg-ecobank-accent text-white shadow-lg'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>

          {/* Speed */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400">Speed:</span>
            <div className="flex bg-ecobank-dark/50 rounded-xl p-1">
              {speeds.map(({ id, label }) => (
                <button
                  key={id}
                  onClick={() => setSpeed(id as Speed)}
                  className={`px-3 py-1.5 rounded-lg text-sm transition-all ${
                    speed === id ? 'bg-ecobank-blue text-white' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Channel */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400">Channel:</span>
            <div className="flex bg-ecobank-dark/50 rounded-xl p-1">
              {channels.map(({ id, icon: Icon, label }) => (
                <button
                  key={id}
                  onClick={() => setChannel(id as Channel)}
                  className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 text-sm transition-all ${
                    channel === id ? 'bg-ecobank-orange text-white' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 ml-auto">
            <button
              onClick={handleReset}
              className="px-4 py-2 rounded-xl bg-gray-700 hover:bg-gray-600 text-white flex items-center gap-2 transition-all"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleStart}
              disabled={isRunning}
              className={`px-6 py-2 rounded-xl flex items-center gap-2 font-medium transition-all ${
                isRunning
                  ? 'bg-gray-600 cursor-not-allowed'
                  : 'bg-gradient-to-r from-ecobank-accent to-emerald-500 hover:from-emerald-500 hover:to-ecobank-accent text-white shadow-lg'
              }`}
            >
              <Play className="w-4 h-4" />
              Start Demo
            </motion.button>
          </div>
        </div>
      </motion.div>

      {/* Demo Content Grid */}
      <div className="grid grid-cols-12 gap-4">
        {/* Left - Customer Card */}
        <div className="col-span-12 lg:col-span-3">
          <CustomerCard customer={customer} transaction={transaction} status={state.status} />
        </div>

        {/* Center - Pipeline & Simulators */}
        <div className="col-span-12 lg:col-span-6 space-y-4">
          <ProcessingPipeline steps={state.steps} currentStep={state.currentStep} />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ATMSimulator status={state.status} channel={channel} amount={transaction.amount} />
            <LogsPanel logs={state.logs} />
          </div>
        </div>

        {/* Right - Validations & Stats */}
        <div className="col-span-12 lg:col-span-3 space-y-4">
          <ValidationChecks validations={state.validations} />
          <StatsPanel elapsed={state.elapsedTime} failed={state.totalFailed} refunded={state.totalRefunded} />
        </div>
      </div>
    </div>
  );
};

export default DemoPage;
