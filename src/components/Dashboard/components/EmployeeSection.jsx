import React from 'react';
import ProgressBar from './ProgressBar';

const EmployeeSection = ({ title, employees, variant }) => {
  return (
    <div className="bg-surface border border-border rounded-lg p-8 shadow-sm">
      <h3 className="font-semibold text-primary-700 mb-6">
        {title} ({employees.length})
      </h3>

      <div className="space-y-4 max-h-105 overflow-y-auto pr-2">
        {employees.map((emp) => (
          <div
            key={emp.id}
            className="bg-muted rounded-md p-4 hover:bg-primary-50 transition"
          >
            <p className="font-medium text-primary-700">{emp.name}</p>
            <p className="text-xs text-muted-dark">{emp.position}</p>

            {emp.inspectionProgress !== undefined && (
              <div className="mt-3">
                <ProgressBar value={emp.inspectionProgress} variant={variant} />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default EmployeeSection;
