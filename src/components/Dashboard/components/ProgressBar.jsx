import React from 'react';

const ProgressBar = ({ value, variant }) => {
  const styles = {
    success: 'bg-primary-600',
    primary: 'bg-primary-100',
    muted: 'bg-muted-dark',
  };
  return (
    <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
      <div
        className={`h-full transition-all duration-500 ${styles[variant]}`}
        style={{ width: `${value}%` }}
      />
    </div>
  );
};

export default ProgressBar;
