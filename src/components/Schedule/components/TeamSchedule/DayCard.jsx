import React from 'react';
import { Users } from 'lucide-react';
import { isToday } from './shiftHelpers';
import EmployeeShiftCard from './EmployeeShiftCard';

const DayCard = ({ day }) => {
  const today = isToday(day.date);

  return (
    <div
      className={`overflow-hidden rounded-lg shadow-sm transition-shadow hover:shadow-lg bg-surface ${
        today ? 'border-2 border-primary-500' : 'border border-border'
      }`}
    >
      {/* Day Header */}
      <div
        className={`p-3 sm:p-4 border-b border-border ${
          today ? 'bg-primary-500' : 'bg-primary-50'
        }`}
      >
        <h3
          className={`font-semibold text-sm sm:text-base ${
            today ? 'text-white' : 'text-primary-700'
          }`}
        >
          {day.dayName}
          {today && (
            <span className="ml-2 text-xs font-normal opacity-80">(Today)</span>
          )}
        </h3>
        <p
          className={`text-xs sm:text-sm mt-0.5 ${
            today ? 'text-white/80' : 'text-muted-dark'
          }`}
        >
          {day.dateStr}
        </p>
      </div>

      {/* Employees List */}
      <div className="p-3 sm:p-4">
        {day.employees.length === 0 ? (
          <div className="text-center py-6">
            <Users className="w-8 h-8 mx-auto mb-2 opacity-30 text-muted-dark" />
            <p className="text-xs sm:text-sm text-muted-dark">
              No shifts scheduled
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {day.employees.map((emp, empIndex) => (
              <EmployeeShiftCard key={emp.id + '-' + empIndex} employee={emp} />
            ))}
          </div>
        )}
      </div>

      {/* Employee Count Footer */}
      {day.employees.length > 0 && (
        <div className="px-3 sm:px-4 py-2 text-center text-xs font-medium bg-background text-muted-dark border-t border-border">
          {day.employees.length}{' '}
          {day.employees.length === 1 ? 'employee' : 'employees'} scheduled
        </div>
      )}
    </div>
  );
};

export default DayCard;
