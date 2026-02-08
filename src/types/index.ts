// ── Demo types (existing) ──
export interface Customer {
  name: string;
  phone: string;
  maskedPAN: string;
  accountType: string;
}

export interface Transaction {
  amount: number;
  channel: 'ATM' | 'Mobile' | 'Web';
  status: 'waiting' | 'processing' | 'success' | 'failed';
}

export interface PipelineStep {
  id: number;
  name: string;
  icon: string;
  status: 'pending' | 'processing' | 'success' | 'failed' | 'skipped';
  duration?: number;
}

export interface ValidationCheck {
  id: string;
  label: string;
  status: 'pending' | 'checking' | 'passed' | 'failed' | null;
}

export interface LogEntry {
  timestamp: Date;
  level: 'INFO' | 'WARN' | 'ERROR' | 'SUCCESS';
  message: string;
  agentName?: string;
  stepNumber?: number;
}

export interface DemoState {
  status: 'idle' | 'running' | 'completed' | 'failed';
  currentStep: number;
  elapsedTime: number;
  totalFailed: number;
  totalRefunded: number;
  steps: PipelineStep[];
  validations: ValidationCheck[];
  logs: LogEntry[];
  result?: string;
}

export type ViewMode = 'cinema' | 'split' | 'flow' | 'present';
export type Speed = 'slow' | 'normal' | 'fast';
export type Channel = 'ATM' | 'Mobile' | 'Web';

// ── Metrics API types ──
export interface PerformanceMetrics {
  averageProcessingTimeMs: number;
  minProcessingTimeMs: number;
  maxProcessingTimeMs: number;
  medianProcessingTimeMs: number;
  p95ProcessingTimeMs: number;
  p99ProcessingTimeMs: number;
  transactionsPerMinute: number;
  transactionsPerHour: number;
  currentlyProcessing: number;
  queuedForReview: number;
}

export interface SLAMetrics {
  targetTimeMinutes: number;
  withinSLA: number;
  outsideSLA: number;
  slaCompliancePercent: number;
  under1Minute: number;
  under5Minutes: number;
  under15Minutes: number;
  over15Minutes: number;
}

export interface ChannelMetrics {
  channel: string;
  totalCount: number;
  successCount: number;
  failureCount: number;
  successRate: number;
  averageTimeMs: number;
  totalAmount: number;
}

export interface ChannelsMap {
  atm: ChannelMetrics;
  mobile: ChannelMetrics;
  web: ChannelMetrics;
  pos: ChannelMetrics;
}

export interface AgentMetrics {
  agentName: string;
  agentId: string;
  totalExecutions: number;
  successCount: number;
  failureCount: number;
  successRate: number;
  averageExecutionTimeMs: number;
  minExecutionTimeMs: number;
  maxExecutionTimeMs: number;
  lastExecutedAt: string;
}

export interface RecentTransaction {
  orchestrationId: string;
  transactionId: string;
  rrn: string;
  amount: number;
  channel: string;
  status: string;
  decision: string;
  durationMs: number;
  processedAt: string;
  customerName: string;
  maskedPAN: string;
}

export interface DashboardData {
  generatedAt: string;
  period: string;
  totalProcessed: number;
  totalApproved: number;
  totalRejected: number;
  totalReview: number;
  totalBlocked: number;
  totalFailed: number;
  totalAmountReversed: number;
  totalAmountPending: number;
  currency: string;
  performance: PerformanceMetrics;
  sla: SLAMetrics;
  byChannel: ChannelsMap;
  agentPerformance: AgentMetrics[];
  recentTransactions: RecentTransaction[];
}

export interface TimeSeriesPoint {
  timestamp: string;
  processed: number;
  approved: number;
  rejected: number;
  failed: number;
  amountReversed: number;
  averageTimeMs: number;
}

export interface TimeSeriesData {
  interval: string;
  data: TimeSeriesPoint[];
}

export interface HealthData {
  status: string;
  service: string;
  timestamp: string;
  todayStats: {
    totalProcessed: number;
    totalApproved: number;
    totalFailed: number;
    slaCompliance: string;
  };
}

export type Period = 'today' | 'week' | 'month' | 'all';

// ── Reversal API types ──
export interface ReversalRequest {
  rrn: string;
  stan: string;
  terminalId: string;
  accountNumber: string;
  pan4: string;
  amount: number;
  transactionTime: string;
  channel: string;
  cardNetwork: string;
}

export interface AgentStepResult {
  agentName: string;
  status: string;
  durationMs: number;
  result: Record<string, unknown> | null;
  summary: string;
}

export interface ReversalResponse {
  success: boolean;
  orchestrationId: string;
  transactionId: string;
  agentResults: {
    step1_IdentityResolution: AgentStepResult | null;
    step2_DebitVerification: AgentStepResult | null;
    step3_RiskAssessment: AgentStepResult | null;
    step4_Decision: AgentStepResult | null;
    step5_Execution: AgentStepResult | null;
  };
  decision: string;
  message: string;
  shouldNotifyCustomer: boolean;
  notificationMessage: string | null;
  durationMs: number;
  processedAt: string;
  auditTrail: string[];
}

export interface WebhookEntry {
  orchestrationId: string;
  transactionId: string;
  createdAt: string;
  status: string;
  decision: string;
  durationMs: number;
  requestBody: {
    rrn: string;
    stan: string;
    terminalId: string;
    accountNumber: string;
    paN4: string;
    amount: number;
    transactionTime: string;
    messageType: string;
    channel: string;
    cardNetwork: string;
    additionalContext: string | null;
  };
  responseData: {
    success: boolean;
    decision: string;
    message: string;
    shouldNotifyCustomer: boolean;
    notificationMessage: string | null;
    agentResults: {
      step1_IdentityResolution: AgentStepResult | null;
      step2_DebitVerification: AgentStepResult | null;
      step3_RiskAssessment: AgentStepResult | null;
      step4_Decision: AgentStepResult | null;
      step5_Execution: AgentStepResult | null;
    };
    executionDetails: Record<string, unknown> | null;
    processedAt: string;
    durationMs: number;
    auditTrail: string[];
  };
}
