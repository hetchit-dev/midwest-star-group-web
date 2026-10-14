import React from 'react';
import { Clock } from 'lucide-react';
import { getLabelChipStyle, getLabelColor } from '../../../../utils/labelColors';

const EmployeeShiftCard = ({ employee }) => {
  const labels = employee.labels || [];

  return (
    <div
      className="p-3 rounded-lg transition-all hover:shadow-md bg-primary-50/50"
      style={{ borderLeft: '3px solid var(--color-primary-700)' }}
    >
      <p className="font-medium text-sm text-primary-700 mb-2">
        {employee.name}
      </p>
      <div className="flex items-center gap-1.5">
        <Clock className="w-3.5 h-3.5 flex-shrink-0 text-muted-dark" />
        <p className="text-xs sm:text-sm font-medium text-muted-dark">
          {employee.startTime} - {employee.endTime}
        </p>
      </div>

      {/* Shift labels */}
      {labels.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-2">
          {labels.map((label) => (
            <span
              key={label.id}
              className="text-[10px] sm:text-xs px-2 py-0.5 rounded font-medium border"
              style={getLabelChipStyle(getLabelColor(label))}
            >
              {label.title}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

export default EmployeeShiftCard;
