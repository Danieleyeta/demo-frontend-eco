import axios from 'axios';
import type {
  DashboardData,
  TimeSeriesData,
  PerformanceMetrics,
  SLAMetrics,
  AgentMetrics,
  ChannelsMap,
  RecentTransaction,
  HealthData,
  ReversalRequest,
  ReversalResponse,
  WebhookEntry,
} from '../types';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15_000, // 15 second timeout - never hang forever
});

// ── Response time logging (dev only) ──
if (import.meta.env.DEV) {
  api.interceptors.request.use((config) => {
    (config as unknown as Record<string, unknown>)._startTime = Date.now();
    return config;
  });
  api.interceptors.response.use(
    (response) => {
      const start = (response.config as unknown as Record<string, unknown>)._startTime as number;
      if (start) {
        const ms = Date.now() - start;
        const url = response.config.url || '';
        const color = ms > 3000 ? '\x1b[31m' : ms > 1000 ? '\x1b[33m' : '\x1b[32m';
        console.log(`${color}[API] ${url} → ${ms}ms\x1b[0m`);
      }
      return response;
    },
    (error) => {
      const start = (error.config as unknown as Record<string, unknown>)?._startTime as number;
      if (start) {
        const ms = Date.now() - start;
        const url = error.config?.url || '';
        console.log(`\x1b[31m[API] ${url} → FAILED ${ms}ms (${error.code || error.message})\x1b[0m`);
      }
      return Promise.reject(error);
    }
  );
}

// ── Demo API ──
export interface DemoStartRequest {
  customerName: string;
  phoneNumber: string;
  maskedPAN: string;
  accountType: string;
  amount: number;
  channel: string;
  speed: string;
  simulateFailure?: boolean;
  failureType?: string;
}

export const demoApi = {
  start: (data: DemoStartRequest) => api.post('/demo/start', data),
  getStatus: (sessionId: string) => api.get(`/demo/status/${sessionId}`),
  getLogs: (sessionId: string, since: number = 0) =>
    api.get(`/demo/logs/${sessionId}?since=${since}`),
  reset: (sessionId: string) => api.post(`/demo/reset/${sessionId}`),
};

// ── Metrics API ──
export const metricsApi = {
  getDashboard: (period: string = 'today') =>
    api.get<DashboardData>(`/metrics/dashboard?period=${period}`),

  getTimeSeries: (interval: string = 'hour', points: number = 24) =>
    api.get<TimeSeriesData>(`/metrics/timeseries?interval=${interval}&points=${points}`),

  getPerformance: (period: string = 'today') =>
    api.get<PerformanceMetrics>(`/metrics/performance?period=${period}`),

  getSLA: (period: string = 'today') =>
    api.get<SLAMetrics>(`/metrics/sla?period=${period}`),

  getAgents: (period: string = 'today') =>
    api.get<AgentMetrics[]>(`/metrics/agents?period=${period}`),

  getChannels: (period: string = 'today') =>
    api.get<ChannelsMap>(`/metrics/channels?period=${period}`),

  getRecent: (limit: number = 20) =>
    api.get<RecentTransaction[]>(`/metrics/recent?limit=${limit}`),

  getHealth: () =>
    api.get<HealthData>(`/metrics/health`),
};

// ── Reversal API ──
export const reversalApi = {
  submit: (data: ReversalRequest) =>
    api.post<ReversalResponse>('/reversal/webhook', data, { timeout: 120_000 }), // 2 min – reversals run through multi-agent pipeline

  getRecent: () =>
    api.get<WebhookEntry[]>('/reversal/webhook/recent'),
};

export default api;
