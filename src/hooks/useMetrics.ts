import { useState, useEffect, useCallback, useRef } from 'react';
import { metricsApi } from '../services/api';
import type {
  DashboardData,
  TimeSeriesData,
  PerformanceMetrics,
  SLAMetrics,
  AgentMetrics,
  ChannelsMap,
  RecentTransaction,
  HealthData,
  Period,
} from '../types';

// ────────────────────────────────────────────────
// Module-level cache (survives re-renders, cleared on page refresh)
// ────────────────────────────────────────────────
interface CachedPeriodData {
  dashboard: DashboardData | null;
  timeSeries: TimeSeriesData | null;
  performance: PerformanceMetrics | null;
  sla: SLAMetrics | null;
  agents: AgentMetrics[] | null;
  channels: ChannelsMap | null;
  recent: RecentTransaction[] | null;
  fetchedAt: number;
}

const periodCache = new Map<string, CachedPeriodData>();
let cachedHealth: HealthData | null = null;

const CACHE_FRESH_MS = 60_000; // 1 min – skip network if cache is this fresh
const PRELOAD_PERIODS: Period[] = ['today', 'week', 'month'];

/** Silently populate cache for a period without touching React state */
async function preloadPeriod(p: string): Promise<void> {
  const existing = periodCache.get(p);
  if (existing && Date.now() - existing.fetchedAt < CACHE_FRESH_MS) return;
  try {
    const results = await Promise.allSettled([
      metricsApi.getDashboard(p),
      metricsApi.getTimeSeries('hour', 24),
      metricsApi.getPerformance(p),
      metricsApi.getSLA(p),
      metricsApi.getAgents(p),
      metricsApi.getChannels(p),
      metricsApi.getRecent(20),
    ]);
    if (results.some(r => r.status === 'fulfilled')) {
      periodCache.set(p, {
        dashboard: results[0].status === 'fulfilled' ? results[0].value.data : null,
        timeSeries: results[1].status === 'fulfilled' ? results[1].value.data : null,
        performance: results[2].status === 'fulfilled' ? results[2].value.data : null,
        sla: results[3].status === 'fulfilled' ? results[3].value.data : null,
        agents: results[4].status === 'fulfilled' ? results[4].value.data : null,
        channels: results[5].status === 'fulfilled' ? results[5].value.data : null,
        recent: results[6].status === 'fulfilled' ? results[6].value.data : null,
        fetchedAt: Date.now(),
      });
    }
  } catch {
    // Preload failures are silent
  }
}

// ────────────────────────────────────────────────
// Hook
// ────────────────────────────────────────────────
export interface UseMetricsReturn {
  dashboard: DashboardData | null;
  timeSeries: TimeSeriesData | null;
  performance: PerformanceMetrics | null;
  sla: SLAMetrics | null;
  agents: AgentMetrics[] | null;
  channels: ChannelsMap | null;
  recent: RecentTransaction[] | null;
  health: HealthData | null;
  initialLoading: boolean;
  refreshing: boolean;
  error: string | null;
  period: Period;
  setPeriod: (p: Period) => void;
  refresh: () => void;
}

export function useMetrics(autoRefreshMs = 30000): UseMetricsReturn {
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [timeSeries, setTimeSeries] = useState<TimeSeriesData | null>(null);
  const [performance, setPerformance] = useState<PerformanceMetrics | null>(null);
  const [sla, setSla] = useState<SLAMetrics | null>(null);
  const [agents, setAgents] = useState<AgentMetrics[] | null>(null);
  const [channels, setChannels] = useState<ChannelsMap | null>(null);
  const [recent, setRecent] = useState<RecentTransaction[] | null>(null);
  const [health, setHealth] = useState<HealthData | null>(cachedHealth);
  const [initialLoading, setInitialLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [period, setPeriodState] = useState<Period>('week');

  const requestIdRef = useRef(0);
  const intervalRef = useRef<number | null>(null);
  const hasLoadedOnce = useRef(false);
  const periodRef = useRef<Period>('week');
  const preloadedRef = useRef(false);

  const applyCachedData = useCallback((cached: CachedPeriodData) => {
    if (cached.dashboard) setDashboard(cached.dashboard);
    if (cached.timeSeries) setTimeSeries(cached.timeSeries);
    if (cached.performance) setPerformance(cached.performance);
    if (cached.sla) setSla(cached.sla);
    if (cached.agents) setAgents(cached.agents);
    if (cached.channels) setChannels(cached.channels);
    if (cached.recent) setRecent(cached.recent);
  }, []);

  const fetchAll = useCallback(async (targetPeriod: string, options?: { background?: boolean }) => {
    const requestId = ++requestIdRef.current;
    const isBackground = options?.background ?? false;

    // ── 1. Serve from cache immediately ──
    const cached = periodCache.get(targetPeriod);
    if (cached) {
      applyCachedData(cached);
      setInitialLoading(false);
      hasLoadedOnce.current = true;

      // Cache is still fresh – skip the network
      if (Date.now() - cached.fetchedAt < CACHE_FRESH_MS) {
        return;
      }
    }

    // ── 2. Determine loading state ──
    if (!cached && !hasLoadedOnce.current) {
      setInitialLoading(true);   // blocking overlay – first ever load
    } else {
      setRefreshing(true);       // non-blocking indicator
    }

    if (!isBackground) setError(null);

    // ── 3. Fetch all endpoints in parallel ──
    try {
      const results = await Promise.allSettled([
        metricsApi.getDashboard(targetPeriod),
        metricsApi.getTimeSeries('hour', 24),
        metricsApi.getPerformance(targetPeriod),
        metricsApi.getSLA(targetPeriod),
        metricsApi.getAgents(targetPeriod),
        metricsApi.getChannels(targetPeriod),
        metricsApi.getRecent(20),
        metricsApi.getHealth(),
      ]);

      // Discard stale requests (user switched period before response arrived)
      if (requestId !== requestIdRef.current) return;

      const newDashboard = results[0].status === 'fulfilled' ? results[0].value.data : null;
      const newTimeSeries = results[1].status === 'fulfilled' ? results[1].value.data : null;
      const newPerformance = results[2].status === 'fulfilled' ? results[2].value.data : null;
      const newSla = results[3].status === 'fulfilled' ? results[3].value.data : null;
      const newAgents = results[4].status === 'fulfilled' ? results[4].value.data : null;
      const newChannels = results[5].status === 'fulfilled' ? results[5].value.data : null;
      const newRecent = results[6].status === 'fulfilled' ? results[6].value.data : null;
      const newHealth = results[7].status === 'fulfilled' ? results[7].value.data : null;

      // ── 4. Merge: keep previous value if this endpoint failed ──
      const prev = periodCache.get(targetPeriod);
      const merged: CachedPeriodData = {
        dashboard: newDashboard ?? prev?.dashboard ?? null,
        timeSeries: newTimeSeries ?? prev?.timeSeries ?? null,
        performance: newPerformance ?? prev?.performance ?? null,
        sla: newSla ?? prev?.sla ?? null,
        agents: newAgents ?? prev?.agents ?? null,
        channels: newChannels ?? prev?.channels ?? null,
        recent: newRecent ?? prev?.recent ?? null,
        fetchedAt: Date.now(),
      };

      periodCache.set(targetPeriod, merged);

      if (newHealth) {
        cachedHealth = newHealth;
        setHealth(newHealth);
      }

      // ── 5. Apply to state (never regress to null if we had data) ──
      setDashboard(old => merged.dashboard ?? old);
      setTimeSeries(old => merged.timeSeries ?? old);
      setPerformance(old => merged.performance ?? old);
      setSla(old => merged.sla ?? old);
      setAgents(old => merged.agents ?? old);
      setChannels(old => merged.channels ?? old);
      setRecent(old => merged.recent ?? old);

      hasLoadedOnce.current = true;

      if (results.every(r => r.status === 'rejected')) {
        setError('Unable to connect to backend API');
      }
    } catch {
      if (requestId !== requestIdRef.current) return;
      if (!isBackground) setError('Failed to fetch metrics');
    } finally {
      if (requestId === requestIdRef.current) {
        setInitialLoading(false);
        setRefreshing(false);
      }
    }
  }, [applyCachedData]);

  // Period change – instant from cache, background refresh
  const setPeriod = useCallback((p: Period) => {
    periodRef.current = p;
    setPeriodState(p);
    fetchAll(p);
  }, [fetchAll]);

  // Mount: kick off first fetch
  useEffect(() => {
    fetchAll(periodRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-refresh (silent background)
  useEffect(() => {
    if (autoRefreshMs > 0) {
      intervalRef.current = window.setInterval(() => {
        fetchAll(periodRef.current, { background: true });
      }, autoRefreshMs);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [fetchAll, autoRefreshMs]);

  // Eagerly preload other periods once first load succeeds
  useEffect(() => {
    if (!initialLoading && hasLoadedOnce.current && !preloadedRef.current) {
      preloadedRef.current = true;
      let delay = 2000;
      for (const p of PRELOAD_PERIODS) {
        if (p !== periodRef.current) {
          const d = delay;
          setTimeout(() => preloadPeriod(p), d);
          delay += 3000;
        }
      }
    }
  }, [initialLoading]);

  return {
    dashboard,
    timeSeries,
    performance,
    sla,
    agents,
    channels,
    recent,
    health,
    initialLoading,
    refreshing,
    error,
    period,
    setPeriod,
    refresh: () => fetchAll(periodRef.current),
  };
}
