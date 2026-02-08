import React from 'react';
import KPICards from '../components/KPICards/KPICards';
import TimeSeriesChart from '../components/TimeSeriesChart/TimeSeriesChart';
import ChannelBreakdown from '../components/ChannelBreakdown/ChannelBreakdown';
import AgentPerformance from '../components/AgentPerformance/AgentPerformance';
import SLAGauge from '../components/SLAGauge/SLAGauge';
import TransactionsTable from '../components/TransactionsTable/TransactionsTable';
import LoadingOverlay from '../components/LoadingOverlay/LoadingOverlay';
import type {
  DashboardData,
  TimeSeriesData,
  SLAMetrics,
  ChannelsMap,
  AgentMetrics,
  RecentTransaction,
} from '../types';

interface DashboardPageProps {
  dashboard: DashboardData | null;
  timeSeries: TimeSeriesData | null;
  sla: SLAMetrics | null;
  channels: ChannelsMap | null;
  agents: AgentMetrics[] | null;
  recent: RecentTransaction[] | null;
  loading?: boolean;
}

const DashboardPage: React.FC<DashboardPageProps> = ({
  dashboard,
  timeSeries,
  sla,
  channels,
  agents,
  recent,
  loading = false,
}) => {
  const isInitialLoad = loading && !dashboard;

  return (
    <LoadingOverlay loading={isInitialLoad} message="Loading dashboard data...">
      <div className="space-y-4">
        {/* KPI Cards */}
        <KPICards data={dashboard} />

        {/* Charts Row */}
        <div className="grid grid-cols-12 gap-4">
          {/* Time Series - takes most space */}
          <div className="col-span-12 xl:col-span-7">
            <TimeSeriesChart data={timeSeries} />
          </div>
          {/* SLA + Channels */}
          <div className="col-span-12 xl:col-span-5 space-y-4">
            <SLAGauge sla={sla} />
            <ChannelBreakdown channels={channels} />
          </div>
        </div>

        {/* Agent Performance + Recent Transactions */}
        <div className="grid grid-cols-12 gap-4">
          <div className="col-span-12 xl:col-span-5">
            <AgentPerformance agents={agents} />
          </div>
          <div className="col-span-12 xl:col-span-7">
            <TransactionsTable transactions={dashboard?.recentTransactions?.length ? dashboard.recentTransactions : recent} compact />
          </div>
        </div>
      </div>
    </LoadingOverlay>
  );
};

export default DashboardPage;
