import React, { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal } from 'lucide-react';
import type { LogEntry } from '../../types';

interface LogsPanelProps {
  logs: LogEntry[];
}

const LogsPanel: React.FC<LogsPanelProps> = ({ logs }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'SUCCESS':
        return 'text-ecobank-accent';
      case 'ERROR':
        return 'text-ecobank-red';
      case 'WARN':
        return 'text-ecobank-orange';
      default:
        return 'text-ecobank-blue';
    }
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-ecobank-card/80 backdrop-blur-lg rounded-2xl p-4 shadow-xl border border-white/10 h-full"
    >
      {/* Header */}
      <div className="flex items-center gap-2 mb-3">
        <Terminal className="w-4 h-4 text-ecobank-accent" />
        <span className="text-sm font-medium text-white">System Logs</span>
      </div>

      {/* Logs */}
      <div
        ref={scrollRef}
        className="bg-ecobank-dark/50 rounded-lg p-3 h-[180px] overflow-y-auto font-mono text-xs"
      >
        {logs.length === 0 ? (
          <div className="text-gray-500 text-center py-4">
            System ready. Click Start Demo.
          </div>
        ) : (
          <AnimatePresence>
            {logs.map((log, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex gap-2 mb-1"
              >
                <span className="text-gray-500 shrink-0">{formatTime(log.timestamp)}</span>
                <span className={`font-medium shrink-0 ${getLevelColor(log.level)}`}>
                  {log.level.padEnd(7)}
                </span>
                <span className="text-gray-300 break-all">{log.message}</span>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>
    </motion.div>
  );
};

export default LogsPanel;
