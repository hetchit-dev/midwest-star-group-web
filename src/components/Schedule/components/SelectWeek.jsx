import { useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import moment from 'moment';
import { getWeekStartKey, toDateKey } from '../../../utils/dateUtils';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const parseDateStr = (dateStr) => new Date(`${dateStr}T00:00:00`);

// Six Sunday–Saturday rows covering the month — outside days stay visible so
// the whole selected week highlights as one block.
const buildWeekRows = (viewDate) => {
  const y = viewDate.getFullYear();
  const m = viewDate.getMonth();
  const startDow = new Date(y, m, 1).getDay();
  const daysInMonth = new Date(y, m + 1, 0).getDate();

  return Array.from({ length: 6 }, (_, row) =>
    Array.from({ length: 7 }, (_, col) => {
      const dayNum = row * 7 + col - startDow + 1;
      return {
        date: new Date(y, m, dayNum),
        inMonth: dayNum >= 1 && dayNum <= daysInMonth,
      };
    }),
  );
};

// Prevents the trigger button from losing focus (and closing the popover
// via onBlur) when navigating months inside the popover.
const keepFocus = (e) => e.preventDefault();

/**
 * Picks a whole Sunday–Saturday week. `value` / `onChange` speak the same
 * `YYYY-MM-DD` week-start key used for `defaultShifts` in Firestore.
 * `minWeekKey` / `maxWeekKey` bound the selectable range at either end.
 */
const SelectWeek = ({ value, onChange, minWeekKey, maxWeekKey }) => {
  const [open, setOpen] = useState(false);
  const [viewDate, setViewDate] = useState(() =>
    value ? parseDateStr(value) : new Date(),
  );

  const currentWeekKey = getWeekStartKey(new Date());
  const weekRows = buildWeekRows(viewDate);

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

  const selectWeek = (weekKey) => {
    onChange(weekKey);
    setOpen(false);
  };

  const weekStart = value ? parseDateStr(value) : new Date();
  const weekEnd = moment(weekStart).add(6, 'days');
  const displayLabel = `${moment(weekStart).format('MMM D')} – ${weekEnd.format('MMM D, YYYY')}`;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleToggle}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        className="w-full flex items-center justify-between gap-2 px-3 py-2 border border-border rounded-lg bg-surface text-sm font-medium text-primary-700 outline-none hover:border-primary-300 focus:ring-2 focus:ring-primary-500 transition-colors"
      >
        <span className="flex items-center gap-2">
          <CalendarDays className="w-4 h-4 text-primary-500 shrink-0" />
          {displayLabel}
        </span>
        {value === currentWeekKey && (
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary-100 text-primary-700 font-semibold uppercase tracking-wide">
            This week
          </span>
        )}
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

          {/* Week rows — clicking any day selects its whole week */}
          <div className="flex flex-col gap-1">
            {weekRows.map((row, rowIndex) => {
              const weekKey = getWeekStartKey(row[0].date);
              const isSelected = weekKey === value;
              const isDisabled =
                (minWeekKey && weekKey < minWeekKey) ||
                (maxWeekKey && weekKey > maxWeekKey);

              return (
                <div
                  key={rowIndex}
                  className={`grid grid-cols-7 rounded-md transition-colors ${
                    isDisabled
                      ? 'opacity-40'
                      : isSelected
                        ? 'bg-primary-600'
                        : 'hover:bg-primary-50'
                  }`}
                >
                  {row.map(({ date, inMonth }) => {
                    const isToday = toDateKey(date) === toDateKey(new Date());

                    return (
                      <button
                        key={toDateKey(date)}
                        type="button"
                        disabled={isDisabled}
                        onMouseDown={keepFocus}
                        onClick={() => selectWeek(weekKey)}
                        className={`h-8 rounded-md text-xs transition-colors ${
                          isDisabled ? 'cursor-not-allowed' : 'cursor-pointer'
                        } ${
                          isSelected
                            ? 'text-white font-semibold'
                            : inMonth
                              ? isToday
                                ? 'text-primary-700 font-bold'
                                : 'text-primary-700 font-medium'
                              : 'text-muted-dark/40'
                        }`}
                      >
                        {date.getDate()}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onMouseDown={keepFocus}
            onClick={() => {
              setViewDate(new Date());
              selectWeek(currentWeekKey);
            }}
            className="w-full mt-2 py-1.5 rounded-md text-xs font-semibold text-primary-700 bg-primary-50 hover:bg-primary-100 transition-colors"
          >
            Current week
          </button>
        </div>
      )}
    </div>
  );
};

export default SelectWeek;
