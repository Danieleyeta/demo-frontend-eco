import { useState, useCallback, useRef, useEffect } from 'react';
import type { DemoState, Customer, Transaction, PipelineStep, LogEntry, Speed, Channel } from '../types';
import { demoApi } from '../services/api';

interface UseDemoOptions {
  speed: Speed;
  channel: Channel;
}

const initialCustomer: Customer = {
  name: 'Adaeze Okonkwo',
  phone: '+234 803 XXX 4521',
  maskedPAN: '****7823',
  accountType: 'Savings Account',
};

const initialTransaction: Transaction = {
  amount: 50000,
  channel: 'ATM',
  status: 'waiting',
};

const initialState: DemoState = {
  status: 'idle',
  currentStep: 0,
  elapsedTime: 0,
  totalFailed: 0,
  totalRefunded: 0,
  steps: [],
  validations: [],
  logs: [],
};

const formatValidationLabel = (id: string): string => {
  const labels: Record<string, string> = {
    customerDebited: 'Customer Debited?',
    noPriorReversal: 'No Prior Reversal?',
    sameDayTransaction: 'Same Day TX?',
    original0200Exists: '0200 Exists?',
    isOurCustomer: 'Our Customer?',
    notTransfer: 'Not Transfer?',
  };
  return labels[id] || id;
};

export function useDemo({ speed, channel }: UseDemoOptions) {
  const [state, setState] = useState<DemoState>(initialState);
  const [customer] = useState<Customer>(initialCustomer);
  const [transaction, setTransaction] = useState<Transaction>({ ...initialTransaction, channel });
  const [sessionId, setSessionId] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);
  const pollingRef = useRef<number | null>(null);
  const simulationRef = useRef<number | null>(null);

  // Update transaction channel when it changes
  useEffect(() => {
    setTransaction(prev => ({ ...prev, channel }));
  }, [channel]);

  const addLog = useCallback((level: LogEntry['level'], message: string) => {
    setState(prev => ({
      ...prev,
      logs: [...prev.logs, { timestamp: new Date(), level, message }]
    }));
  }, []);

  const runLocalSimulation = useCallback(() => {
    const delayMs = speed === 'slow' ? 2000 : speed === 'fast' ? 500 : 1000;

    const steps: PipelineStep[] = [
      { id: 1, name: 'Detect 0420', icon: 'Search', status: 'pending' },
      { id: 2, name: 'Extract Data', icon: 'FileText', status: 'pending' },
      { id: 3, name: 'Check Debit', icon: 'CheckSquare', status: 'pending' },
      { id: 4, name: 'Check Reversal', icon: 'RotateCcw', status: 'pending' },
      { id: 5, name: 'Validate Rules', icon: 'ShieldCheck', status: 'pending' },
      { id: 6, name: 'Refund', icon: 'RefreshCw', status: 'pending' },
      { id: 7, name: 'Notify', icon: 'Bell', status: 'pending' },
    ];

    const validationKeys = [
      'customerDebited', 'noPriorReversal', 'sameDayTx',
      'original0200', 'ourCustomer', 'notTransfer'
    ];

    const validationLabels: Record<string, string> = {
      customerDebited: 'Customer Debited?',
      noPriorReversal: 'No Prior Reversal?',
      sameDayTx: 'Same Day TX?',
      original0200: '0200 Exists?',
      ourCustomer: 'Our Customer?',
      notTransfer: 'Not Transfer?',
    };

    let currentStepIndex = 0;
    const startTime = Date.now();

    timerRef.current = window.setInterval(() => {
      setState(prev => ({
        ...prev,
        elapsedTime: (Date.now() - startTime) / 1000
      }));
    }, 100);

    const processStep = () => {
      if (currentStepIndex >= steps.length) {
        if (timerRef.current) clearInterval(timerRef.current);
        setState(prev => ({
          ...prev,
          status: 'completed',
          totalRefunded: prev.totalRefunded + 1,
        }));
        setTransaction(prev => ({ ...prev, status: 'success' }));
        addLog('SUCCESS', '=== REVERSAL COMPLETE ===');
        return;
      }

      // Mark current step as processing
      steps[currentStepIndex].status = 'processing';
      setState(prev => ({
        ...prev,
        currentStep: currentStepIndex + 1,
        steps: [...steps],
      }));
      addLog('INFO', `Processing: ${steps[currentStepIndex].name}...`);

      // For validation step, animate the checks
      if (steps[currentStepIndex].name === 'Validate Rules') {
        let vIdx = 0;
        const checkInterval = window.setInterval(() => {
          if (vIdx >= validationKeys.length) {
            clearInterval(checkInterval);
            return;
          }
          setState(prev => ({
            ...prev,
            validations: validationKeys.map((key, i) => ({
              id: key,
              label: validationLabels[key],
              status: i < vIdx ? 'passed' : i === vIdx ? 'checking' : null,
            })),
          }));
          setTimeout(() => {
            setState(prev => ({
              ...prev,
              validations: validationKeys.map((key, i) => ({
                id: key,
                label: validationLabels[key],
                status: i <= vIdx ? 'passed' : null,
              })),
            }));
            addLog('SUCCESS', `Validation passed: ${validationLabels[validationKeys[vIdx]]}`);
          }, delayMs / 4);
          vIdx++;
        }, delayMs / 3);
      }

      simulationRef.current = window.setTimeout(() => {
        // Mark step as success
        steps[currentStepIndex].status = 'success';
        steps[currentStepIndex].duration = delayMs;
        setState(prev => ({
          ...prev,
          steps: [...steps],
        }));
        addLog('SUCCESS', `${steps[currentStepIndex].name} completed`);

        currentStepIndex++;
        processStep();
      }, delayMs);
    };

    processStep();
  }, [speed, addLog]);

  const startDemo = useCallback(async () => {
    // Reset state
    setState({
      ...initialState,
      status: 'running',
      logs: [{ timestamp: new Date(), level: 'INFO', message: 'System ready. Starting demo simulation...' }],
    });
    setTransaction(prev => ({ ...prev, status: 'processing' }));

    try {
      // Call backend API
      const response = await demoApi.start({
        customerName: customer.name,
        phoneNumber: customer.phone,
        maskedPAN: customer.maskedPAN,
        accountType: customer.accountType,
        amount: transaction.amount,
        channel,
        speed: speed.charAt(0).toUpperCase() + speed.slice(1),
      });

      const { sessionId: newSessionId } = response.data;
      setSessionId(newSessionId);

      // Start elapsed timer
      const startTime = Date.now();
      timerRef.current = window.setInterval(() => {
        setState(prev => ({
          ...prev,
          elapsedTime: (Date.now() - startTime) / 1000
        }));
      }, 100);

      // Start polling for status
      pollingRef.current = window.setInterval(async () => {
        try {
          const statusResponse = await demoApi.getStatus(newSessionId);
          const data = statusResponse.data;

          setState(prev => ({
            ...prev,
            currentStep: data.currentStep || 0,
            steps: data.steps || [],
            validations: Object.entries(data.validations || {}).map(([id, value]) => ({
              id,
              label: formatValidationLabel(id),
              status: value === true ? 'passed' as const : value === false ? 'failed' as const : null,
            })),
            logs: data.logs?.map((l: { timestamp: string; level: LogEntry['level']; message: string }) => ({
              timestamp: new Date(l.timestamp),
              level: l.level,
              message: l.message,
            })) || prev.logs,
          }));

          if (data.status === 'COMPLETED' || data.status === 'FAILED' || data.status === 'BLOCKED') {
            // Stop polling
            if (pollingRef.current) clearInterval(pollingRef.current);
            if (timerRef.current) clearInterval(timerRef.current);

            setState(prev => ({
              ...prev,
              status: data.status === 'COMPLETED' ? 'completed' : 'failed',
              totalRefunded: data.status === 'COMPLETED' ? prev.totalRefunded + 1 : prev.totalRefunded,
              totalFailed: data.status !== 'COMPLETED' ? prev.totalFailed + 1 : prev.totalFailed,
            }));

            setTransaction(prev => ({
              ...prev,
              status: data.status === 'COMPLETED' ? 'success' : 'failed',
            }));
          }
        } catch (error) {
          console.error('Polling error:', error);
        }
      }, 500);

    } catch {
      // Fallback to local simulation if API fails
      addLog('WARN', 'API unavailable. Running local simulation...');
      runLocalSimulation();
    }
  }, [customer, transaction.amount, channel, speed, addLog, runLocalSimulation]);

  const resetDemo = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (pollingRef.current) clearInterval(pollingRef.current);
    if (simulationRef.current) clearTimeout(simulationRef.current);

    if (sessionId) {
      demoApi.reset(sessionId).catch(() => {});
    }

    setState(initialState);
    setTransaction({ ...initialTransaction, channel });
    setSessionId(null);
  }, [sessionId, channel]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (pollingRef.current) clearInterval(pollingRef.current);
      if (simulationRef.current) clearTimeout(simulationRef.current);
    };
  }, []);

  return {
    state,
    customer,
    transaction,
    startDemo,
    resetDemo,
    isRunning: state.status === 'running',
  };
}
