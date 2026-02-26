import React from 'react';

const SummaryCard = ({ title, icon, value, percentage, variant }) => {
  const Icon = icon;
  const styles = {
    success: 'bg-primary-50 border-primary-200 text-primary-700',
    primary: 'bg-surface border-border text-primary-700',
    muted: 'bg-surface border-border text-muted-dark',
  };
  return (
    <div
      className={`border rounded-lg p-6 shadow-sm hover:shadow-md transition ${styles[variant] || 'bg-surface border-border'}`}
    >
      <div className="flex justify-between">
        <p className="text-sm text-muted-dark">{title}</p>
        <Icon className="w-5 h-5 text-muted-dark" />
      </div>

      <h2 className="text-3xl font-semibold mt-3">{value}</h2>
      {percentage !== undefined ? (
        <p className="text-xs mt-2 text-muted-dark">{percentage}% of total</p>
      ) : (
        <p className="text-xs mt-2 text-muted-dark">Active Operators</p>
      )}
    </div>
  );
};

export default SummaryCard;
