import React from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, FileText, Bot, Play,
  CreditCard, RefreshCw, Send
} from 'lucide-react';
import HealthPulse from '../HealthPulse/HealthPulse';
import type { HealthData } from '../../types';

interface SidebarProps {
  health: HealthData | null;
  onRefresh: () => void;
}

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/transactions', icon: FileText, label: 'Transactions' },
  { to: '/initiate', icon: Send, label: 'Initiate Reversal' },
  { to: '/agents', icon: Bot, label: 'AI Agents' },
  { to: '/demo', icon: Play, label: 'Live Demo' },
];

const Sidebar: React.FC<SidebarProps> = ({ health, onRefresh }) => {
  return (
    <motion.aside
      initial={{ x: -80, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className="w-64 bg-ecobank-card/60 backdrop-blur-xl border-r border-white/10 flex flex-col shrink-0"
    >
      {/* Logo */}
      <div className="p-5 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-ecobank-accent to-ecobank-blue rounded-xl flex items-center justify-center shadow-lg">
            <CreditCard className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-white leading-tight">Ecobank</h1>
            <p className="text-[10px] text-gray-400">Agentic AI Reversal</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all ${
                isActive
                  ? 'bg-ecobank-accent/15 text-ecobank-accent border border-ecobank-accent/30'
                  : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent'
              }`
            }
          >
            <Icon className="w-5 h-5" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Bottom section */}
      <div className="p-4 border-t border-white/10 space-y-3">
        {/* Health Pulse */}
        <HealthPulse health={health} />

        {/* Refresh button */}
        <button
          onClick={onRefresh}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-ecobank-dark/50 hover:bg-ecobank-dark/80 rounded-xl text-xs text-gray-400 hover:text-white transition-all"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh Data
        </button>
      </div>
    </motion.aside>
  );
};

export default Sidebar;
