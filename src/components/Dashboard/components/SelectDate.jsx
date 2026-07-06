import { useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { toDateKey } from '../../../utils/dateUtils';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const parseDateStr = (dateStr) => new Date(`${dateStr}T00:00:00`);

const buildMonthGrid = (viewDate) => {
  const y = viewDate.getFullYear();
  const m = viewDate.getMonth();
  const startDow = new Date(y, m, 1).getDay();
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  return Array.from({ length: 42 }, (_, i) => {
    const dayNum = i - startDow + 1;
    return {
      date: new Date(y, m, dayNum),
      inMonth: dayNum >= 1 && dayNum <= daysInMonth,
    };
  });
};

// Prevents the trigger button from losing focus (and closing the popover
// via onBlur) when navigating months inside the popover.
const keepFocus = (e) => e.preventDefault();

const SelectDate = ({ value, onChange, min }) => {
  const [open, setOpen] = useState(false);
  const [viewDate, setViewDate] = useState(() =>
    value ? parseDateStr(value) : new Date(),
  );

  const todayStr = toDateKey(new Date());
  const cells = buildMonthGrid(viewDate);

  const handleToggle = () => {
    if (!open) setViewDate(value ? parseDateStr(value) : new Date());
    setOpen((v) => !v);
  };

  const navigate = (delta) => {
    setViewDate((d) => {
      const next = new Date(d);
      next.setMonth(next.getMonth() + delta);
      return next;
    });
  };

  const displayLabel = value
    ? parseDateStr(value).toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Select date';

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleToggle}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        className="w-full flex items-center justify-between gap-2 px-3 py-2 border border-border rounded-lg bg-surface text-sm text-primary-700 outline-none hover:border-primary-300 focus:ring-2 focus:ring-primary-500 transition-colors"
      >
        <span>{displayLabel}</span>
        <Calendar className="w-4 h-4 text-muted-dark shrink-0" />
      </button>

      {open && (
        <div className="absolute z-50 mt-1 w-72 rounded-lg border border-border bg-surface shadow-lg p-3">
          {/* Month navigation */}
          <div className="flex items-center justify-between mb-2">
            <button
              type="button"
              onMouseDown={keepFocus}
              onClick={() => navigate(-1)}
              className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-primary-50 text-primary-700 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-sm font-semibold text-primary-700">
              {MONTHS[viewDate.getMonth()]} {viewDate.getFullYear()}
            </span>
            <button
              type="button"
              onMouseDown={keepFocus}
              onClick={() => navigate(1)}
              className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-primary-50 text-primary-700 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Weekday headers */}
          <div className="grid grid-cols-7 mb-1">
            {WEEKDAYS.map((d) => (
              <div
                key={d}
                className="text-center text-[10px] font-semibold text-muted-dark"
              >
                {d}
              </div>
            ))}
          </div>

          {/* Day grid */}
          <div className="grid grid-cols-7 gap-y-1">
            {cells.map(({ date, inMonth }, i) => {
              const dateStr = toDateKey(date);
              const isSelected = dateStr === value;
              const isToday = dateStr === todayStr;
              const isDisabled = !inMonth || (min && dateStr < min);

              return (
                <button
                  key={i}
                  type="button"
                  disabled={isDisabled}
                  onMouseDown={keepFocus}
                  onClick={() => {
                    onChange(dateStr);
                    setOpen(false);
                  }}
                  className={`h-8 rounded-md text-xs font-medium transition-colors ${
                    !inMonth
                      ? 'invisible'
                      : isDisabled
                        ? 'text-muted-dark/30 cursor-not-allowed'
                        : isSelected
                          ? 'bg-primary-600 text-white font-semibold'
                          : isToday
                            ? 'bg-primary-50 text-primary-700 font-semibold hover:bg-primary-100'
                            : 'text-primary-700 hover:bg-primary-50'
                  }`}
                >
                  {date.getDate()}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default SelectDate;
