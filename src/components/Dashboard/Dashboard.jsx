import React, { useMemo } from 'react';
import { mockEmployees } from '../../data/mockData';
import SummaryCard from './components/SummaryCard';
import { Users, ClipboardCheck, Clock, CircleAlert } from 'lucide-react';
import ProgressBar from './components/ProgressBar';
import ProgressSection from './components/ProgressSection';
import StatusPieChart from './components/StatusPieChart';
import EmployeeSection from './components/EmployeeSection';

const Dashboard = () => {
  const stats = useMemo(() => {
    const completed = mockEmployees.filter(
      (e) => e.inspectionStatus === 'completed',
    );
    const started = mockEmployees.filter(
      (e) => e.inspectionStatus === 'started',
    );
    const notStarted = mockEmployees.filter(
      (e) => e.inspectionStatus === 'not-started',
    );
    const total = mockEmployees.length;

    return {
      total,
      completed,
      started,
      notStarted,
      completedPct: Math.round((completed.length / total) * 100),
      startedPct: Math.round((started.length / total) * 100),
      notStartedPct: Math.round((notStarted.length / total) * 100),
    };
  }, []);

  return (
    <div className="min-h-screen bg-background px-8 py-10">
      {/* Header */}
      <div className="mb-12">
        <h1 className="text-3xl font-semibold text-primary-700 tracking-tight">
          Dashboard
        </h1>
        <p className="text-muted-dark mt-2">
          Today's Pre-Vehicle Trip Inspection Progress
        </p>
        <p className="text-xs sm:text-sm lg:text-base text-muted-dark">
          {new Date().toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          })}
        </p>
      </div>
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
    </div>
  );
};

export default Dashboard;
