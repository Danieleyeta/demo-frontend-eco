import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle, XCircle, Clock, Shield, Bot, Zap,
  UserCheck, CreditCard, AlertTriangle, Bell, Download
} from 'lucide-react';
import type { ReversalResponse, AgentStepResult } from '../../types';
import { exportToJSON } from '../../utils/export';

interface ReversalResultProps {
  response: ReversalResponse;
}

const STEP_CONFIG: Record<string, { label: string; icon: React.ElementType; color: string }> = {
  step1_IdentityResolution: { label: 'Identity Resolution', icon: UserCheck, color: '#8b5cf6' },
  step2_DebitVerification: { label: 'Debit Verification', icon: CreditCard, color: '#2e86ab' },
  step3_RiskAssessment: { label: 'Risk Assessment', icon: Shield, color: '#f57c00' },
  step4_Decision: { label: 'Decision', icon: Bot, color: '#00a878' },
  step5_Execution: { label: 'Execution', icon: Zap, color: '#06b6d4' },
};

const ReversalResult: React.FC<ReversalResultProps> = ({ response }) => {
  const [revealedSteps, setRevealedSteps] = useState(0);
  const [showAudit, setShowAudit] = useState(false);

  const steps = Object.entries(response.agentResults) as [string, AgentStepResult | null][];

  useEffect(() => {
    setRevealedSteps(0);
    setShowAudit(false);
    let i = 0;
    const interval = setInterval(() => {
      i++;
      setRevealedSteps(i);
      if (i >= steps.length) {
        clearInterval(interval);
        setTimeout(() => setShowAudit(true), 400);
      }
    }, 600);
    return () => clearInterval(interval);
  }, [response, steps.length]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {/* Header */}
      <div className={`rounded-2xl p-5 border ${response.success ? 'bg-ecobank-accent/10 border-ecobank-accent/30' : 'bg-ecobank-red/10 border-ecobank-red/30'}`}>
        <div className="flex items-center gap-3 mb-3">
          {response.success ? (
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}>
              <CheckCircle className="w-8 h-8 text-ecobank-accent" />
            </motion.div>
          ) : (
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}>
              <XCircle className="w-8 h-8 text-ecobank-red" />
            </motion.div>
          )}
          <div>
            <h3 className={`text-lg font-bold ${response.success ? 'text-ecobank-accent' : 'text-ecobank-red'}`}>
              {response.decision}
            </h3>
            <p className="text-xs text-gray-400">{response.message}</p>
          </div>
          <div className="ml-auto flex items-center gap-4">
            <div className="text-right">
              <div className="flex items-center gap-1 text-ecobank-blue">
                <Clock className="w-4 h-4" />
                <span className="text-sm font-semibold">{(response.durationMs / 1000).toFixed(1)}s</span>
              </div>
              <p className="text-[10px] text-gray-500 font-mono">{response.orchestrationId.slice(0, 18)}...</p>
            </div>
            <button
              onClick={() => exportToJSON(response, `reversal-${response.orchestrationId.slice(0, 8)}`)}
              className="p-2 bg-ecobank-dark/50 hover:bg-ecobank-dark/80 rounded-lg transition-colors"
              title="Export JSON"
            >
              <Download className="w-4 h-4 text-gray-400" />
            </button>
          </div>
        </div>
        <p className="text-xs text-gray-400 font-mono">{response.transactionId}</p>
      </div>

      {/* Agent pipeline steps */}
      <div className="bg-ecobank-card/80 backdrop-blur-lg rounded-2xl p-5 border border-white/10">
        <h4 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
          <Bot className="w-4 h-4 text-ecobank-accent" />
          Agent Pipeline Results
        </h4>
        <div className="space-y-3">
          <AnimatePresence>
            {steps.map(([key, step], i) => {
              if (i >= revealedSteps) return null;
              const cfg = STEP_CONFIG[key];
              if (!cfg) return null;
              const Icon = cfg.icon;
              const isSuccess = step?.status === 'SUCCESS';
              const isFailed = step?.status === 'FAILED';

              return (
                <motion.div
                  key={key}
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4 }}
                  className={`rounded-xl p-4 border ${
                    step === null ? 'bg-gray-800/40 border-gray-700' :
                    isSuccess ? 'bg-ecobank-accent/5 border-ecobank-accent/20' :
                    isFailed ? 'bg-ecobank-red/5 border-ecobank-red/20' :
                    'bg-ecobank-blue/5 border-ecobank-blue/20'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ backgroundColor: cfg.color + '20' }}>
                      <Icon className="w-5 h-5" style={{ color: cfg.color }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-white">{cfg.label}</span>
                        {step ? (
                          isSuccess ? <CheckCircle className="w-4 h-4 text-ecobank-accent" /> :
                          isFailed ? <XCircle className="w-4 h-4 text-ecobank-red" /> :
                          <AlertTriangle className="w-4 h-4 text-ecobank-orange" />
                        ) : (
                          <span className="text-xs text-gray-500">Skipped</span>
                        )}
                      </div>
                      {step && (
                        <p className="text-xs text-gray-400 mt-0.5 truncate">{step.summary}</p>
                      )}
                    </div>
                    {step && (
                      <span className="text-xs text-gray-400 shrink-0">
                        {step.durationMs > 0 ? `${(step.durationMs / 1000).toFixed(1)}s` : '—'}
                      </span>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>

      {/* Notification */}
      {response.shouldNotifyCustomer && response.notificationMessage && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: showAudit ? 1 : 0 }}
          className="bg-ecobank-blue/10 border border-ecobank-blue/30 rounded-2xl p-4 flex items-start gap-3"
        >
          <Bell className="w-5 h-5 text-ecobank-blue shrink-0 mt-0.5" />
          <div>
            <span className="text-xs font-medium text-ecobank-blue">Customer Notification</span>
            <p className="text-sm text-gray-300 mt-1">{response.notificationMessage}</p>
          </div>
        </motion.div>
      )}

      {/* Audit Trail */}
      {showAudit && response.auditTrail.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-ecobank-card/80 backdrop-blur-lg rounded-2xl p-5 border border-white/10"
        >
          <h4 className="text-sm font-semibold text-white mb-3">Audit Trail</h4>
          <div className="bg-ecobank-dark/50 rounded-lg p-3 font-mono text-xs space-y-1 max-h-[200px] overflow-y-auto">
            {response.auditTrail.map((entry, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.05 }}
                className="text-gray-300"
              >
                {entry}
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default ReversalResult;
