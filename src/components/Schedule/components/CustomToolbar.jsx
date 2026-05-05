import { useState } from 'react';
import { Calendar, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import moment from 'moment';

const CustomToolbar = ({ label, onNavigate }) => {
  const currentDate = moment(label, 'MMMM YYYY');
  const currentMonth = currentDate.month();
  const currentYear = currentDate.year();
  const months = moment.months();
  const years = Array.from({ length: 10 }, (_, i) => currentYear + i);

  const [monthOpen, setMonthOpen] = useState(false);
  const [yearOpen, setYearOpen] = useState(false);

  const handleNavigate = (type, value) => {
    let newDate;
    if (type === 0) {
      newDate = currentDate.clone().month(value);
    } else {
      newDate = currentDate.clone().year(value);
    }
    onNavigate('DATE', newDate.toDate());
  };

  return (
    <div className="flex flex-col sm:flex-row items-center mb-6 pt-1 pb-4 border-b border-border">
      {/* Today + arrows */}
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
            className="bg-primary-50 text-primary-700 hover:bg-primary-100 p-2 shadow-sm rounded-md transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={() => onNavigate('NEXT')}
            className="bg-primary-50 text-primary-700 hover:bg-primary-100 p-2 shadow-sm rounded-md transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Month + Year custom dropdowns */}
      <div className="flex items-center gap-2">

        {/* Month dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => { setMonthOpen((v) => !v); setYearOpen(false); }}
            onBlur={() => setTimeout(() => setMonthOpen(false), 150)}
            className="flex items-center justify-between gap-2 h-10 pl-3 pr-2 rounded-md border-2 border-primary-100 bg-white text-sm font-semibold text-primary-700 hover:border-primary-300 transition-colors outline-none min-w-36"
          >
            <span>{months[currentMonth]}</span>
            <ChevronDown
              className="w-4 h-4 text-primary-400 shrink-0 transition-transform"
              style={{ transform: monthOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
            />
          </button>
          {monthOpen && (
            <div className="absolute z-50 mt-1 w-full rounded-md border-2 border-primary-100 bg-white shadow-lg overflow-y-auto max-h-52">
              {months.map((month, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => { handleNavigate(0, index); setMonthOpen(false); }}
                  className="w-full text-left px-3 py-2 text-sm transition-colors"
                  style={{
                    backgroundColor: currentMonth === index ? '#e8f1f1' : 'transparent',
                    color: currentMonth === index ? '#234c4e' : '#374151',
                    fontWeight: currentMonth === index ? '600' : '400',
                  }}
                  onMouseEnter={(e) => { if (currentMonth !== index) e.currentTarget.style.backgroundColor = '#e8f1f1'; }}
                  onMouseLeave={(e) => { if (currentMonth !== index) e.currentTarget.style.backgroundColor = 'transparent'; }}
                >
                  {month}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Year dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => { setYearOpen((v) => !v); setMonthOpen(false); }}
            onBlur={() => setTimeout(() => setYearOpen(false), 150)}
            className="flex items-center justify-between gap-2 h-10 pl-3 pr-2 rounded-md border-2 border-primary-100 bg-white text-sm font-semibold text-primary-700 hover:border-primary-300 transition-colors outline-none min-w-24"
          >
            <span>{currentYear}</span>
            <ChevronDown
              className="w-4 h-4 text-primary-400 shrink-0 transition-transform"
              style={{ transform: yearOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
            />
          </button>
          {yearOpen && (
            <div className="absolute z-50 mt-1 w-full rounded-md border-2 border-primary-100 bg-white shadow-lg overflow-y-auto max-h-52">
              {years.map((year) => (
                <button
                  key={year}
                  type="button"
                  onClick={() => { handleNavigate(1, year); setYearOpen(false); }}
                  className="w-full text-left px-3 py-2 text-sm transition-colors"
                  style={{
                    backgroundColor: currentYear === year ? '#e8f1f1' : 'transparent',
                    color: currentYear === year ? '#234c4e' : '#374151',
                    fontWeight: currentYear === year ? '600' : '400',
                  }}
                  onMouseEnter={(e) => { if (currentYear !== year) e.currentTarget.style.backgroundColor = '#e8f1f1'; }}
                  onMouseLeave={(e) => { if (currentYear !== year) e.currentTarget.style.backgroundColor = 'transparent'; }}
                >
                  {year}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="hidden sm:block w-32" />
    </div>
  );
};

export default CustomToolbar;
