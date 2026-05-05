import { Loader2 } from 'lucide-react';
import SummaryCard from './components/SummaryCard';
import { Users, ClipboardCheck, Clock, CircleAlert } from 'lucide-react';
import ProgressSection from './components/ProgressSection';
import StatusPieChart from './components/StatusPieChart';
import EmployeeSection from './components/EmployeeSection';
import useDashboardStats from '../../hooks/useDashboardStats';
import PageHeader from '../../ui/PageHeader';

const Dashboard = () => {
  const { stats, isLoading } = useDashboardStats();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <PageHeader
        title="Dashboard"
        subtitle={`Today's Pre-Vehicle Trip Inspection Progress · ${new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}`}
      />

      {isLoading ? (
        <div className="flex items-center justify-center gap-2 py-20 text-muted-dark">
          <Loader2 className="w-5 h-5 animate-spin" />
          Loading dashboard...
        </div>
      ) : (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            <SummaryCard title="Total Employees" icon={Users} value={stats.total} />
            <SummaryCard
              title="Completed"
              icon={ClipboardCheck}
              value={stats.completed.length}
              percentage={stats.completedPct}
              variant="success"
            />
            <SummaryCard
              title="In Progress"
              icon={Clock}
              value={stats.started.length}
              percentage={stats.startedPct}
              variant="primary"
            />
            <SummaryCard
              title="Not Started"
              icon={CircleAlert}
              value={stats.notStarted.length}
              percentage={stats.notStartedPct}
              variant="muted"
            />
          </div>

          {/* Analytics */}
          <div className="grid lg:grid-cols-2 gap-10 mb-16">
            <ProgressSection stats={stats} />
            <StatusPieChart stats={stats} />
          </div>

          {/* Employees */}
          <div className="grid lg:grid-cols-3 gap-10">
            <EmployeeSection
              title="Completed"
              employees={stats.completed}
              variant="success"
            />
            <EmployeeSection
              title="In Progress"
              employees={stats.started}
              variant="primary"
            />
            <EmployeeSection
              title="Not Started"
              employees={stats.notStarted}
              variant="muted"
            />
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;