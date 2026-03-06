import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import moment from 'moment';
import React from 'react';

const CustomToolbar = ({ label, onNavigate }) => {
  const currentDate = moment(label, 'MMMM YYYY');
  const currentMonth = currentDate.month();
  const currentYear = currentDate.year();
  const months = moment.months();
  const years = Array.from({ length: 10 }, (_, i) => currentYear + i);

  const handleNavigate = (type, value) => {
    let newDate;
    if (type === 0) {
      // Month change
      newDate = currentDate.clone().month(value);
    } else {
      // Year change
      newDate = currentDate.clone().year(value);
    }

    onNavigate('DATE', newDate.toDate());
  };
  return (
    <div className="flex flex-col sm:flex-row items-center mb-6 pb-4 border-b border-border">
      {/* First line: Today + arrows */}
      <div className="flex gap-2 justify-center sm:justify-start mb-2 sm:mb-0 mr-5">
        <button
          onClick={() => onNavigate('TODAY')}
          className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-md hover:bg-primary-600 transition"
        >
          <Calendar className="w-4 h-4" />
          Today
        </button>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigate('PREV')}
            variant="ghost"
            className="bg-teal-50 text-teal-700 hover:bg-teal-100 p-2 shadow-sm rounded-sm "
            size="sm"
          >
            <ChevronLeft className="w-5 h-5 text-primary-700" />
          </button>

          <button
            onClick={() => onNavigate('NEXT')}
            variant="ghost"
            className="bg-teal-50 text-teal-700 hover:bg-teal-100 p-2 shadow-sm rounded-sm"
          >
            <ChevronRight className="w-5 h-5 text-primary-700" />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <select
          value={currentMonth}
          onChange={(e) => handleNavigate(0, Number(e.target.value))}
          className="px-3 py-2 rounded-sm font-semibold border-2 border-slate-200 text-slate-900 focus:ring-2 focus:ring-teal-500 outline-none"
        >
          {months.map((month, index) => (
            <option key={index} value={index}>
              {month}
            </option>
          ))}
        </select>
        <select
          value={currentYear}
          onChange={(e) => handleNavigate(1, Number(e.target.value))}
          className="px-3 py-2 rounded-sm font-semibold border-2 border-slate-200 text-slate-900 focus:ring-2 focus:ring-teal-500 outline-none"
        >
          {years.map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </select>
      </div>
      <div className="hidden sm:block w-32"></div>

      {/* Second line: Month/Year label */}
      {/* <h2 className="text-xl font-semibold text-primary-700 w-full text-center md:text-left">
        {label}
      </h2> */}
    </div>
  );
};

export default CustomToolbar;
