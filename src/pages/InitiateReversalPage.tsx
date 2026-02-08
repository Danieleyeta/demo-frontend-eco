import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Send, Loader, RotateCcw } from 'lucide-react';
import { reversalApi } from '../services/api';
import type { ReversalRequest, ReversalResponse } from '../types';
import ReversalResult from '../components/ReversalResult/ReversalResult';

const defaultValues: ReversalRequest = {
  rrn: '1234567890',
  stan: '',
  terminalId: 'ATM001',
  accountNumber: '0123456789',
  pan4: '4567',
  amount: 1500,
  transactionTime: new Date().toISOString().slice(0, 16),
  channel: 'ATM',
  cardNetwork: 'Verve',
};

const CHANNELS = ['ATM', 'Mobile', 'Web', 'POS'];
const CARD_NETWORKS = ['Verve', 'Visa', 'Mastercard'];

const InitiateReversalPage: React.FC = () => {
  const [form, setForm] = useState<ReversalRequest>(defaultValues);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<ReversalResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const updateField = (field: keyof ReversalRequest, value: string | number) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setResult(null);
    setError(null);

    try {
      const payload = {
        ...form,
        transactionTime: new Date(form.transactionTime).toISOString(),
      };
      const response = await reversalApi.submit(payload);
      setResult(response.data);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to submit reversal';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setForm(defaultValues);
    setResult(null);
    setError(null);
  };

  const fields: { key: keyof ReversalRequest; label: string; type: string; required: boolean }[] = [
    { key: 'rrn', label: 'RRN (Retrieval Reference)', type: 'text', required: true },
    { key: 'stan', label: 'STAN', type: 'text', required: true },
    { key: 'terminalId', label: 'Terminal ID', type: 'text', required: true },
    { key: 'accountNumber', label: 'Account Number', type: 'text', required: true },
    { key: 'pan4', label: 'Last 4 Digits (PAN)', type: 'text', required: true },
    { key: 'amount', label: 'Amount (NGN)', type: 'number', required: true },
    { key: 'transactionTime', label: 'Transaction Time', type: 'datetime-local', required: true },
  ];

  return (
    <div className="grid grid-cols-12 gap-6">
      {/* Form */}
      <div className="col-span-12 xl:col-span-5">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-ecobank-card/80 backdrop-blur-lg rounded-2xl p-6 shadow-xl border border-white/10 sticky top-6"
        >
          <h3 className="text-lg font-semibold text-white mb-1">Initiate Manual Reversal</h3>
          <p className="text-xs text-gray-400 mb-6">Enter the original transaction details to initiate a reversal through the automated processing pipeline.</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {fields.map(({ key, label, type, required }) => (
              <div key={key}>
                <label className="block text-xs text-gray-400 mb-1.5">{label}</label>
                <input
                  type={type}
                  value={form[key]}
                  onChange={(e) => updateField(key, type === 'number' ? parseFloat(e.target.value) || 0 : e.target.value)}
                  required={required}
                  className="w-full bg-ecobank-dark/60 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-ecobank-blue/50 transition-colors"
                  placeholder={label}
                />
              </div>
            ))}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1.5">Channel</label>
                <select
                  value={form.channel}
                  onChange={(e) => updateField('channel', e.target.value)}
                  className="w-full bg-ecobank-dark/60 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-ecobank-blue/50 transition-colors appearance-none cursor-pointer"
                >
                  {CHANNELS.map((ch) => (
                    <option key={ch} value={ch}>{ch}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1.5">Card Network</label>
                <select
                  value={form.cardNetwork}
                  onChange={(e) => updateField('cardNetwork', e.target.value)}
                  className="w-full bg-ecobank-dark/60 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-ecobank-blue/50 transition-colors appearance-none cursor-pointer"
                >
                  {CARD_NETWORKS.map((cn) => (
                    <option key={cn} value={cn}>{cn}</option>
                  ))}
                </select>
              </div>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-ecobank-red/10 border border-ecobank-red/30 rounded-xl p-3 text-sm text-ecobank-red"
              >
                {error}
              </motion.div>
            )}

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={handleReset}
                className="px-4 py-2.5 rounded-xl bg-gray-700 hover:bg-gray-600 text-white flex items-center gap-2 text-sm transition-all"
              >
                <RotateCcw className="w-4 h-4" />
                Reset
              </button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={submitting}
                className={`flex-1 py-2.5 rounded-xl flex items-center justify-center gap-2 text-sm font-medium transition-all ${
                  submitting
                    ? 'bg-gray-600 cursor-not-allowed'
                    : 'bg-gradient-to-r from-ecobank-accent to-emerald-500 hover:from-emerald-500 hover:to-ecobank-accent text-white shadow-lg'
                }`}
              >
                {submitting ? (
                  <>
                    <Loader className="w-4 h-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Submit Reversal
                  </>
                )}
              </motion.button>
            </div>
          </form>
        </motion.div>
      </div>

      {/* Result */}
      <div className="col-span-12 xl:col-span-7">
        {submitting && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-ecobank-card/80 backdrop-blur-lg rounded-2xl p-12 border border-white/10 flex flex-col items-center justify-center"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 2, ease: 'linear' }}
            >
              <Loader className="w-12 h-12 text-ecobank-blue" />
            </motion.div>
            <p className="text-sm text-gray-300 mt-4">Processing reversal operation...</p>
            <p className="text-xs text-gray-500 mt-1">Validating and executing reversal — please wait</p>

            {/* Animated progress steps */}
            <div className="mt-6 space-y-2 w-full max-w-md">
              {['Identity Resolution', 'Debit Verification', 'Risk Assessment', 'Decision', 'Execution'].map((step, i) => (
                <motion.div
                  key={step}
                  initial={{ opacity: 0.3 }}
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ repeat: Infinity, duration: 2, delay: i * 0.4 }}
                  className="flex items-center gap-3 px-4 py-2 bg-ecobank-dark/40 rounded-lg"
                >
                  <div className="w-2 h-2 rounded-full bg-ecobank-blue" />
                  <span className="text-xs text-gray-400">{step}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {result && <ReversalResult response={result} />}

        {!submitting && !result && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-ecobank-card/40 rounded-2xl p-12 border border-dashed border-white/10 flex flex-col items-center justify-center text-center"
          >
            <Send className="w-12 h-12 text-gray-600 mb-4" />
            <p className="text-sm text-gray-400">Submit a reversal request to view the processing results and audit trail here.</p>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default InitiateReversalPage;
