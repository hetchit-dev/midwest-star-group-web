import React from 'react';
import { Clock } from 'lucide-react';
import {
  getShiftBorderColor,
  getShiftBgClass,
  getShiftBadgeClass,
  getShiftLabel,
} from './ShiftHelpers';

const EmployeeShiftCard = ({ employee }) => {
  return (
    <div
      className={`p-3 rounded-lg transition-all hover:shadow-md ${getShiftBgClass(employee.shiftType)}`}
      style={{
        borderLeft: `3px solid ${getShiftBorderColor(employee.shiftType)}`,
      }}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <p className="font-medium text-sm text-primary-700">{employee.name}</p>
        <span
          className={`text-xs px-2 py-0.5 rounded font-medium whitespace-nowrap ${getShiftBadgeClass(employee.shiftType)}`}
        >
          {getShiftLabel(employee.shiftType)}
        </span>
      </div>
      <div className="flex items-center gap-1.5">
        <Clock className="w-3.5 h-3.5 flex-shrink-0 text-muted-dark" />
        <p className="text-xs sm:text-sm font-medium text-muted-dark">
          {employee.startTime} - {employee.endTime}
        </p>
      </div>
    </div>
  );
};

export default EmployeeShiftCard;
