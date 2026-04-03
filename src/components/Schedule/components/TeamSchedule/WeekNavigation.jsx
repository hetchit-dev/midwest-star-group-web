import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, CalendarDays } from 'lucide-react';
import DatePicker from 'react-datepicker';
import moment from 'moment';
import 'react-datepicker/dist/react-datepicker.css';
import '../calendarStyles.css';

const WeekNavigation = ({
  weekLabel,
  currentWeekStart,
  goToPreviousWeek,
  goToNextWeek,
  goToCurrentWeek,
  goToDate,
}) => {
  const [open, setOpen] = useState(false);
  const anchorRef = useRef(null);

  const weekStart = moment(currentWeekStart).startOf('day');
  const weekEnd = moment(currentWeekStart).add(6, 'days').endOf('day');

  const dayClassName = (date) => {
    const m = moment(date).startOf('day');
    if (m.isSameOrAfter(weekStart) && m.isSameOrBefore(weekEnd)) {
      return 'rdp-week-highlight';
    }
    return undefined;
  };

  const handleSelect = (date) => {
    goToDate(date);
    setOpen(false);
  };

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-surface border border-border rounded-lg shadow-sm p-4">
      <button
        onClick={goToPreviousWeek}
        className="flex items-center gap-1 px-4 py-2 rounded-sm text-sm font-medium text-primary-700 bg-primary-50 hover:bg-primary-100 transition-colors"
      >
        <ChevronLeft size={16} />
        Previous
      </button>

      <div className="flex items-center gap-3 relative">
        <button
          ref={anchorRef}
          onClick={() => setOpen((v) => !v)}
          className="flex items-center gap-2 text-base sm:text-lg font-bold text-primary-700 hover:text-primary-500 transition-colors cursor-pointer select-none"
          aria-label="Open calendar to select week"
        >
          <CalendarDays size={18} className="text-primary-500" />
          {weekLabel}
        </button>

        {open && (
          <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 z-50 shadow-lg rounded-lg overflow-hidden border border-border bg-surface">
            <DatePicker
              inline
              selected={currentWeekStart}
              onChange={handleSelect}
              dayClassName={dayClassName}
              calendarClassName="rdp-team-calendar"
            />
          </div>
        )}

        <button
          onClick={goToCurrentWeek}
          className="px-3 py-1 rounded-sm text-xs font-semibold bg-primary-500 text-white hover:bg-primary-600 transition-colors"
        >
          Today
        </button>
      </div>

      <button
        onClick={goToNextWeek}
        className="flex items-center gap-1 px-4 py-2 rounded-sm text-sm font-medium text-primary-700 bg-primary-50 hover:bg-primary-100 transition-colors"
      >
        Next
        <ChevronRight size={16} />
      </button>
    </div>
  );
};

export default WeekNavigation;
