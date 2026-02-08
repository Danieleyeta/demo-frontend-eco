import React from 'react';
import { motion } from 'framer-motion';
import {
  Film, SplitSquareHorizontal, GitBranch, Presentation,
  Smartphone, Globe, CreditCard, Play, RotateCcw
} from 'lucide-react';
import type { ViewMode, Speed, Channel } from '../../types';

interface HeaderProps {
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  speed: Speed;
  setSpeed: (speed: Speed) => void;
  channel: Channel;
  setChannel: (channel: Channel) => void;
  onStart: () => void;
  onReset: () => void;
  isRunning: boolean;
}

const Header: React.FC<HeaderProps> = ({
  viewMode, setViewMode, speed, setSpeed, channel, setChannel,
  onStart, onReset, isRunning
}) => {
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
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-ecobank-card/80 backdrop-blur-lg rounded-2xl p-4 shadow-xl border border-white/10"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Title */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-ecobank-accent to-ecobank-blue rounded-xl flex items-center justify-center">
            <CreditCard className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent">
              Agentic AI - Failed Transaction Reversal
            </h1>
            <p className="text-xs text-gray-400">Board Presentation Demo</p>
          </div>
        </div>

        {/* Controls */}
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
                    speed === id
                      ? 'bg-ecobank-blue text-white'
                      : 'text-gray-400 hover:text-white'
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
                    channel === id
                      ? 'bg-ecobank-orange text-white'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2">
            <button
              onClick={onReset}
              className="px-4 py-2 rounded-xl bg-gray-700 hover:bg-gray-600 text-white flex items-center gap-2 transition-all"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onStart}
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
      </div>
    </motion.header>
  );
};

export default Header;
