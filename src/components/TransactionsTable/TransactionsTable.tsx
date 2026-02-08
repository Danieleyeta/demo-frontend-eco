import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FileText, CheckCircle, XCircle, AlertTriangle, Copy,
  Clock, Filter, Search, Download, ExternalLink
} from 'lucide-react';
import type { RecentTransaction } from '../../types';
import { exportToCSV } from '../../utils/export';

interface TransactionsTableProps {
  transactions: RecentTransaction[] | null;
  compact?: boolean;
}

const STATUS_CONFIG: Record<string, { color: string; bg: string; icon: React.ElementType }> = {
  COMPLETED: { color: 'text-ecobank-accent', bg: 'bg-ecobank-accent/10', icon: CheckCircle },
  FAILED: { color: 'text-ecobank-red', bg: 'bg-ecobank-red/10', icon: XCircle },
  DUPLICATE: { color: 'text-ecobank-orange', bg: 'bg-ecobank-orange/10', icon: Copy },
  BLOCKED: { color: 'text-ecobank-red', bg: 'bg-ecobank-red/10', icon: AlertTriangle },
  PROCESSING: { color: 'text-ecobank-blue', bg: 'bg-ecobank-blue/10', icon: Clock },
};

const TransactionsTable: React.FC<TransactionsTableProps> = ({ transactions, compact = false }) => {
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [channelFilter, setChannelFilter] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  const statuses = useMemo(() => {
    const set = new Set((transactions ?? []).map(t => t.status));
    return ['ALL', ...Array.from(set)];
  }, [transactions]);

  const channelsList = useMemo(() => {
    const set = new Set((transactions ?? []).map(t => t.channel));
    return ['ALL', ...Array.from(set)];
  }, [transactions]);

  const filtered = useMemo(() => {
    return (transactions ?? []).filter((t) => {
      if (statusFilter !== 'ALL' && t.status !== statusFilter) return false;
      if (channelFilter !== 'ALL' && t.channel !== channelFilter) return false;
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        return (
          t.rrn.toLowerCase().includes(term) ||
          t.maskedPAN.toLowerCase().includes(term) ||
          t.transactionId.toLowerCase().includes(term)
        );
      }
      return true;
    });
  }, [transactions, statusFilter, channelFilter, searchTerm]);

  const displayItems = compact ? filtered.slice(0, 5) : filtered;

  const handleExport = () => {
    const data = filtered.map((t) => ({
      Status: t.status,
      RRN: t.rrn,
      PAN: t.maskedPAN,
      Channel: t.channel,
      Amount: t.amount,
      Duration_s: (t.durationMs / 1000).toFixed(1),
      Decision: t.decision,
      ProcessedAt: t.processedAt,
      TransactionId: t.transactionId,
      OrchestrationId: t.orchestrationId,
    }));
    exportToCSV(data as unknown as Record<string, unknown>[], 'transactions');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-ecobank-card/80 backdrop-blur-lg rounded-2xl p-5 shadow-xl border border-white/10"
    >
      {/* Header & Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-ecobank-accent" />
          <h3 className="text-sm font-semibold text-white">
            {compact ? 'Recent Transactions' : 'All Transactions'}
          </h3>
          <span className="text-xs text-gray-400 bg-ecobank-dark/50 px-2 py-0.5 rounded-full">
            {filtered.length}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!compact && (
            <>
              {/* Search */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search RRN, PAN..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="bg-ecobank-dark/50 border border-white/10 rounded-lg pl-9 pr-3 py-1.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-ecobank-blue/50 w-[180px]"
                />
              </div>

              {/* Status filter */}
              <div className="flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-gray-400" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-ecobank-dark/50 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none focus:border-ecobank-blue/50 appearance-none cursor-pointer"
                >
                  {statuses.map((s) => (
                    <option key={s} value={s}>{s === 'ALL' ? 'All Status' : s}</option>
                  ))}
                </select>
              </div>

              {/* Channel filter */}
              <select
                value={channelFilter}
                onChange={(e) => setChannelFilter(e.target.value)}
                className="bg-ecobank-dark/50 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none focus:border-ecobank-blue/50 appearance-none cursor-pointer"
              >
                {channelsList.map((c) => (
                  <option key={c} value={c}>{c === 'ALL' ? 'All Channels' : c}</option>
                ))}
              </select>
            </>
          )}

          {/* Export */}
          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-ecobank-dark/50 hover:bg-ecobank-dark/80 rounded-lg text-xs text-gray-400 hover:text-white transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            CSV
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-white/10">
              <th className="pb-3 text-xs text-gray-400 font-medium">Status</th>
              <th className="pb-3 text-xs text-gray-400 font-medium">RRN</th>
              <th className="pb-3 text-xs text-gray-400 font-medium">PAN</th>
              <th className="pb-3 text-xs text-gray-400 font-medium">Channel</th>
              <th className="pb-3 text-xs text-gray-400 font-medium text-right">Amount</th>
              <th className="pb-3 text-xs text-gray-400 font-medium text-right">Duration</th>
              <th className="pb-3 text-xs text-gray-400 font-medium">Decision</th>
              <th className="pb-3 text-xs text-gray-400 font-medium">Time</th>
              <th className="pb-3 text-xs text-gray-400 font-medium w-8"></th>
            </tr>
          </thead>
          <tbody>
            {displayItems.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-8 text-center text-gray-500 text-sm">
                  No transactions found
                </td>
              </tr>
            ) : (
              displayItems.map((txn, i) => {
                const cfg = STATUS_CONFIG[txn.status] || STATUS_CONFIG.PROCESSING;
                const StatusIcon = cfg.icon;
                return (
                  <motion.tr
                    key={txn.orchestrationId}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.03 }}
                    onClick={() => navigate(`/transactions/${txn.orchestrationId}`, { state: { txnSummary: txn } })}
                    className="border-b border-white/5 hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    <td className="py-3">
                      <div className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg ${cfg.bg}`}>
                        <StatusIcon className={`w-3 h-3 ${cfg.color}`} />
                        <span className={`text-xs font-medium ${cfg.color}`}>{txn.status}</span>
                      </div>
                    </td>
                    <td className="py-3 text-xs text-gray-300 font-mono">{txn.rrn}</td>
                    <td className="py-3 text-xs text-gray-300 font-mono">{txn.maskedPAN}</td>
                    <td className="py-3 text-xs text-gray-300">{txn.channel}</td>
                    <td className="py-3 text-xs text-white font-semibold text-right">
                      ₦{txn.amount.toLocaleString()}
                    </td>
                    <td className="py-3 text-xs text-gray-300 text-right">
                      {(txn.durationMs / 1000).toFixed(1)}s
                    </td>
                    <td className="py-3 text-xs text-gray-300">{txn.decision}</td>
                    <td className="py-3 text-xs text-gray-400">
                      {new Date(txn.processedAt).toLocaleString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: false,
                      })}
                    </td>
                    <td className="py-3">
                      <ExternalLink className="w-3.5 h-3.5 text-gray-500 hover:text-ecobank-blue" />
                    </td>
                  </motion.tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
};

export default TransactionsTable;
