import React, { useEffect, useState } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft, CheckCircle, XCircle, Clock, Bot, Download,
  UserCheck, CreditCard, Shield, Zap, AlertTriangle, Bell, Copy, FileJson
} from 'lucide-react';
import { reversalApi } from '../services/api';
import type { WebhookEntry, AgentStepResult, RecentTransaction } from '../types';
import LoadingOverlay from '../components/LoadingOverlay/LoadingOverlay';
import { exportToJSON, exportToCSV } from '../utils/export';

const STEP_META: Record<string, { label: string; icon: React.ElementType; color: string }> = {
  step1_IdentityResolution: { label: 'Identity Resolution', icon: UserCheck, color: '#8b5cf6' },
  step2_DebitVerification: { label: 'Debit Verification', icon: CreditCard, color: '#2e86ab' },
  step3_RiskAssessment: { label: 'Risk Assessment', icon: Shield, color: '#f57c00' },
  step4_Decision: { label: 'Decision', icon: Bot, color: '#00a878' },
  step5_Execution: { label: 'Execution', icon: Zap, color: '#06b6d4' },
};

const TransactionDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const txnSummary = (location.state as { txnSummary?: RecentTransaction })?.txnSummary ?? null;

  const [entry, setEntry] = useState<WebhookEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [fetchFailed, setFetchFailed] = useState(false);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const res = await reversalApi.getRecent();
        const found = res.data.find((e) => e.orchestrationId === id);
        if (found) {
          setEntry(found);
        } else {
          setFetchFailed(true);
        }
      } catch {
        setFetchFailed(true);
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <LoadingOverlay loading={true} message="Loading transaction details...">
          <div className="w-[300px] h-[200px]" />
        </LoadingOverlay>
      </div>
    );
  }

  // No full data AND no summary fallback
  if (!entry && !txnSummary) {
    return (
      <div className="text-center py-20">
        <XCircle className="w-12 h-12 text-ecobank-red mx-auto mb-4" />
        <p className="text-gray-400">Transaction not found</p>
        <Link to="/transactions" className="text-ecobank-blue text-sm mt-4 inline-block hover:underline">
          Back to Transactions
        </Link>
      </div>
    );
  }

  // ── Full detail view (webhook data available) ──
  if (entry) {
    return <FullDetailView entry={entry} />;
  }

  // ── Summary fallback view (only metrics data from table click) ──
  return <SummaryFallbackView txn={txnSummary!} fetchFailed={fetchFailed} />;
};

// ────────────────────────────────────────────────
// Full detail when webhook data is available
// ────────────────────────────────────────────────
const FullDetailView: React.FC<{ entry: WebhookEntry }> = ({ entry }) => {
  const isSuccess = entry.status === 'COMPLETED';
  const statusColor = isSuccess ? 'text-ecobank-accent' : entry.status === 'FAILED' ? 'text-ecobank-red' : 'text-ecobank-orange';
  const statusBg = isSuccess ? 'bg-ecobank-accent/10 border-ecobank-accent/30' : entry.status === 'FAILED' ? 'bg-ecobank-red/10 border-ecobank-red/30' : 'bg-ecobank-orange/10 border-ecobank-orange/30';

  const steps = entry.responseData?.agentResults
    ? Object.entries(entry.responseData.agentResults) as [string, AgentStepResult | null][]
    : [];

  const handleExportJSON = () => exportToJSON(entry, `txn-${entry.orchestrationId.slice(0, 8)}`);
  const handleExportCSV = () => {
    const flat = {
      orchestrationId: entry.orchestrationId,
      transactionId: entry.transactionId,
      status: entry.status,
      decision: entry.decision,
      rrn: entry.requestBody.rrn,
      stan: entry.requestBody.stan,
      terminalId: entry.requestBody.terminalId,
      accountNumber: entry.requestBody.accountNumber,
      pan4: entry.requestBody.paN4,
      amount: entry.requestBody.amount,
      channel: entry.requestBody.channel,
      cardNetwork: entry.requestBody.cardNetwork,
      durationMs: entry.durationMs,
      createdAt: entry.createdAt,
    };
    exportToCSV([flat], `txn-${entry.orchestrationId.slice(0, 8)}`);
  };

  return (
    <div className="space-y-4">
      {/* Back + Header */}
      <div className="flex items-center justify-between">
        <Link to="/transactions" className="flex items-center gap-2 text-gray-400 hover:text-white text-sm transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Back to Transactions
        </Link>
        <div className="flex gap-2">
          <button onClick={handleExportCSV} className="flex items-center gap-2 px-3 py-2 bg-ecobank-dark/50 hover:bg-ecobank-dark/80 rounded-xl text-xs text-gray-400 hover:text-white transition-colors">
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <button onClick={handleExportJSON} className="flex items-center gap-2 px-3 py-2 bg-ecobank-dark/50 hover:bg-ecobank-dark/80 rounded-xl text-xs text-gray-400 hover:text-white transition-colors">
            <FileJson className="w-3.5 h-3.5" />
            Export JSON
          </button>
        </div>
      </div>

      {/* Status banner */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`rounded-2xl p-5 border ${statusBg}`}
      >
        <div className="flex items-center gap-4">
          {isSuccess ? <CheckCircle className="w-10 h-10 text-ecobank-accent" /> :
           entry.status === 'FAILED' ? <XCircle className="w-10 h-10 text-ecobank-red" /> :
           <Copy className="w-10 h-10 text-ecobank-orange" />}
          <div className="flex-1">
            <h2 className={`text-xl font-bold ${statusColor}`}>{entry.status}</h2>
            <p className="text-xs text-gray-400 mt-0.5">{entry.responseData?.message}</p>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-1 text-ecobank-blue">
              <Clock className="w-4 h-4" />
              <span className="font-semibold">{(entry.durationMs / 1000).toFixed(1)}s</span>
            </div>
            <span className="text-[10px] text-gray-500">
              {new Date(entry.createdAt).toLocaleString()}
            </span>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-12 gap-4">
        {/* Request details */}
        <div className="col-span-12 xl:col-span-4">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-ecobank-card/80 backdrop-blur-lg rounded-2xl p-5 border border-white/10"
          >
            <h4 className="text-sm font-semibold text-white mb-4">Request Details</h4>
            <div className="space-y-3 text-sm">
              {[
                ['Transaction ID', entry.transactionId],
                ['Orchestration ID', entry.orchestrationId],
                ['RRN', entry.requestBody.rrn],
                ['STAN', entry.requestBody.stan],
                ['Terminal ID', entry.requestBody.terminalId],
                ['Account', entry.requestBody.accountNumber],
                ['PAN (Last 4)', entry.requestBody.paN4],
                ['Amount', `₦${entry.requestBody.amount.toLocaleString()}`],
                ['Channel', entry.requestBody.channel],
                ['Card Network', entry.requestBody.cardNetwork],
                ['Message Type', entry.requestBody.messageType],
                ['Transaction Time', new Date(entry.requestBody.transactionTime).toLocaleString()],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between">
                  <span className="text-gray-400">{label}</span>
                  <span className="text-white font-mono text-xs text-right max-w-[180px] break-all">{value}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Agent results */}
        <div className="col-span-12 xl:col-span-8 space-y-4">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-ecobank-card/80 backdrop-blur-lg rounded-2xl p-5 border border-white/10"
          >
            <h4 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
              <Bot className="w-4 h-4 text-ecobank-accent" />
              Processing Pipeline
            </h4>
            <div className="space-y-3">
              {steps.map(([key, step], i) => {
                const meta = STEP_META[key];
                if (!meta) return null;
                const Icon = meta.icon;
                const stepSuccess = step?.status === 'SUCCESS';
                const stepFailed = step?.status === 'FAILED';

                return (
                  <motion.div
                    key={key}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className={`rounded-xl p-4 border ${
                      step === null ? 'bg-gray-800/40 border-gray-700' :
                      stepSuccess ? 'bg-ecobank-accent/5 border-ecobank-accent/20' :
                      stepFailed ? 'bg-ecobank-red/5 border-ecobank-red/20' :
                      'bg-ecobank-dark/40 border-white/5'
                    }`}
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: meta.color + '20' }}>
                        <Icon className="w-4 h-4" style={{ color: meta.color }} />
                      </div>
                      <span className="text-sm font-medium text-white flex-1">{meta.label}</span>
                      {step ? (
                        <>
                          {stepSuccess ? <CheckCircle className="w-4 h-4 text-ecobank-accent" /> :
                           stepFailed ? <XCircle className="w-4 h-4 text-ecobank-red" /> :
                           <AlertTriangle className="w-4 h-4 text-ecobank-orange" />}
                          <span className="text-xs text-gray-400 ml-1">
                            {step.durationMs > 0 ? `${(step.durationMs / 1000).toFixed(1)}s` : '—'}
                          </span>
                        </>
                      ) : (
                        <span className="text-xs text-gray-500">Skipped</span>
                      )}
                    </div>
                    {step?.summary && (
                      <p className="text-xs text-gray-400 ml-11">{step.summary}</p>
                    )}
                    {step?.result && (
                      <div className="mt-2 ml-11 bg-ecobank-dark/40 rounded-lg p-3 text-[11px] font-mono text-gray-400 overflow-x-auto max-h-[120px] overflow-y-auto">
                        <pre>{JSON.stringify(step.result, null, 2)}</pre>
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </motion.div>

          {/* Notification */}
          {entry.responseData?.shouldNotifyCustomer && entry.responseData?.notificationMessage && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-ecobank-blue/10 border border-ecobank-blue/30 rounded-2xl p-4 flex items-start gap-3"
            >
              <Bell className="w-5 h-5 text-ecobank-blue shrink-0 mt-0.5" />
              <div>
                <span className="text-xs font-medium text-ecobank-blue">Customer Notification</span>
                <p className="text-sm text-gray-300 mt-1">{entry.responseData.notificationMessage}</p>
              </div>
            </motion.div>
          )}

          {/* Audit trail */}
          {entry.responseData?.auditTrail && entry.responseData.auditTrail.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-ecobank-card/80 backdrop-blur-lg rounded-2xl p-5 border border-white/10"
            >
              <h4 className="text-sm font-semibold text-white mb-3">Audit Trail</h4>
              <div className="bg-ecobank-dark/50 rounded-lg p-3 font-mono text-xs space-y-1 max-h-[250px] overflow-y-auto">
                {entry.responseData.auditTrail.map((line, i) => (
                  <div key={i} className="text-gray-300">{line}</div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

// ────────────────────────────────────────────────
// Fallback when only summary data from metrics/recent is available
// ────────────────────────────────────────────────
const SummaryFallbackView: React.FC<{ txn: RecentTransaction; fetchFailed: boolean }> = ({ txn, fetchFailed }) => {
  const isSuccess = txn.status === 'COMPLETED';
  const statusColor = isSuccess ? 'text-ecobank-accent' : txn.status === 'FAILED' ? 'text-ecobank-red' : 'text-ecobank-orange';
  const statusBg = isSuccess ? 'bg-ecobank-accent/10 border-ecobank-accent/30' : txn.status === 'FAILED' ? 'bg-ecobank-red/10 border-ecobank-red/30' : 'bg-ecobank-orange/10 border-ecobank-orange/30';

  const handleExportCSV = () => {
    exportToCSV([{
      orchestrationId: txn.orchestrationId,
      transactionId: txn.transactionId,
      status: txn.status,
      decision: txn.decision,
      rrn: txn.rrn,
      maskedPAN: txn.maskedPAN,
      customerName: txn.customerName,
      amount: txn.amount,
      channel: txn.channel,
      durationMs: txn.durationMs,
      processedAt: txn.processedAt,
    }], `txn-${txn.orchestrationId.slice(0, 8)}`);
  };

  const handleExportJSON = () => exportToJSON(txn, `txn-${txn.orchestrationId.slice(0, 8)}`);

  return (
    <div className="space-y-4">
      {/* Back + Header */}
      <div className="flex items-center justify-between">
        <Link to="/transactions" className="flex items-center gap-2 text-gray-400 hover:text-white text-sm transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Back to Transactions
        </Link>
        <div className="flex gap-2">
          <button onClick={handleExportCSV} className="flex items-center gap-2 px-3 py-2 bg-ecobank-dark/50 hover:bg-ecobank-dark/80 rounded-xl text-xs text-gray-400 hover:text-white transition-colors">
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <button onClick={handleExportJSON} className="flex items-center gap-2 px-3 py-2 bg-ecobank-dark/50 hover:bg-ecobank-dark/80 rounded-xl text-xs text-gray-400 hover:text-white transition-colors">
            <FileJson className="w-3.5 h-3.5" />
            Export JSON
          </button>
        </div>
      </div>

      {fetchFailed && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-ecobank-orange/10 border border-ecobank-orange/30 rounded-xl p-3 text-xs text-ecobank-orange"
        >
          Detailed pipeline data is unavailable. Showing transaction summary.
        </motion.div>
      )}

      {/* Status banner */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`rounded-2xl p-5 border ${statusBg}`}
      >
        <div className="flex items-center gap-4">
          {isSuccess ? <CheckCircle className="w-10 h-10 text-ecobank-accent" /> :
           txn.status === 'FAILED' ? <XCircle className="w-10 h-10 text-ecobank-red" /> :
           <Copy className="w-10 h-10 text-ecobank-orange" />}
          <div className="flex-1">
            <h2 className={`text-xl font-bold ${statusColor}`}>{txn.status}</h2>
            <p className="text-xs text-gray-400 mt-0.5">Decision: {txn.decision}</p>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-1 text-ecobank-blue">
              <Clock className="w-4 h-4" />
              <span className="font-semibold">{(txn.durationMs / 1000).toFixed(1)}s</span>
            </div>
            <span className="text-[10px] text-gray-500">
              {new Date(txn.processedAt).toLocaleString()}
            </span>
          </div>
        </div>
      </motion.div>

      {/* Summary details */}
      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-12 xl:col-span-5">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-ecobank-card/80 backdrop-blur-lg rounded-2xl p-5 border border-white/10"
          >
            <h4 className="text-sm font-semibold text-white mb-4">Transaction Summary</h4>
            <div className="space-y-3 text-sm">
              {[
                ['Transaction ID', txn.transactionId],
                ['Orchestration ID', txn.orchestrationId],
                ['RRN', txn.rrn],
                ['Customer', txn.customerName],
                ['PAN', txn.maskedPAN],
                ['Amount', `₦${txn.amount.toLocaleString()}`],
                ['Channel', txn.channel],
                ['Decision', txn.decision],
                ['Duration', `${(txn.durationMs / 1000).toFixed(1)}s`],
                ['Processed At', new Date(txn.processedAt).toLocaleString()],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between">
                  <span className="text-gray-400">{label}</span>
                  <span className="text-white font-mono text-xs text-right max-w-[200px] break-all">{value}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        <div className="col-span-12 xl:col-span-7">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-ecobank-card/40 rounded-2xl p-8 border border-dashed border-white/10 flex flex-col items-center justify-center text-center"
          >
            <Bot className="w-12 h-12 text-gray-600 mb-4" />
            <p className="text-sm text-gray-400">
              Full pipeline details (agent results, audit trail) are available for reversals initiated through the webhook.
            </p>
            <p className="text-xs text-gray-500 mt-2">
              Use the "Initiate Reversal" page to submit a new reversal with full traceability.
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default TransactionDetailPage;
