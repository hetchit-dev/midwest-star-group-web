import React from 'react';
import ProgressBar from './ProgressBar';

const ProgressSection = ({ stats }) => {
  return (
    <div className="bg-surface border border-border rounded-lg p-8 shadow-sm">
      <h3 className="text-lg font-semibold text-primary-700 mb-8">
        Inspection Progress
      </h3>

      <div className="space-y-8">
        <div>
          <div className="flex justify-between text-sm mb-3 text-muted-dark">
            <span>Completed</span>
            <span>{stats.completedPct}%</span>
          </div>
          <ProgressBar value={stats.completedPct} variant="success" />
        </div>

        <div>
          <div className="flex justify-between text-sm mb-3 text-muted-dark">
            <span>In Progress</span>
            <span>{stats.startedPct}%</span>
          </div>
          <ProgressBar value={stats.startedPct} variant="primary" />
        </div>

        <div>
          <div className="flex justify-between text-sm mb-3 text-muted-dark">
            <span>Not Started</span>
            <span>{stats.notStartedPct}%</span>
          </div>
          <ProgressBar value={stats.notStartedPct} variant="muted" />
        </div>
      </div>
    </div>
  );
};

export default ProgressSection;
