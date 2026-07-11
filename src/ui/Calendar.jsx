import { DayPicker, useDayPicker } from 'react-day-picker';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../lib/utils';

function MonthCaptionWithNav({
  calendarMonth,
  displayIndex,
  children,
  className,
  ...rest
}) {
  const {
    previousMonth,
    nextMonth,
    goToMonth,
    labels: { labelPrevious, labelNext },
    components: { Chevron },
    classNames,
  } = useDayPicker();

  return (
    <div {...rest} className={className}>
      <button
        type="button"
        className={classNames.button_previous}
        disabled={!previousMonth}
        aria-label={labelPrevious(previousMonth)}
        onClick={() => previousMonth && goToMonth(previousMonth)}
      >
        <Chevron orientation="left" />
      </button>
      {children}
      <button
        type="button"
        className={classNames.button_next}
        disabled={!nextMonth}
        aria-label={labelNext(nextMonth)}
        onClick={() => nextMonth && goToMonth(nextMonth)}
      >
        <Chevron orientation="right" />
      </button>
    </div>
  );
}

export function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn('p-5', className)}
      classNames={{
        months: 'flex flex-col sm:flex-row gap-4',
        month: 'flex flex-col gap-3 w-full',

        month_caption: 'flex items-center justify-between gap-2 h-10 w-full',
        caption_label:
          'flex-1 text-center text-sm font-semibold text-primary-700 select-none',

        button_previous: [
          'w-8 h-8 flex items-center justify-center rounded-lg shrink-0',
          'text-primary-500 bg-primary-50 hover:bg-primary-100 transition-colors',
          'disabled:opacity-40 disabled:cursor-not-allowed',
        ].join(' '),
        button_next: [
          'w-8 h-8 flex items-center justify-center rounded-lg shrink-0',
          'text-primary-500 bg-primary-50 hover:bg-primary-100 transition-colors',
          'disabled:opacity-40 disabled:cursor-not-allowed',
        ].join(' '),

        month_grid: 'w-full border-collapse mt-2',
        weekdays: 'flex',
        weekday:
          'w-9 h-8 text-[0.72rem] font-semibold text-primary-400 text-center',
        weeks: 'flex flex-col gap-0.5 mt-1',
        week: 'flex',

        day: 'relative p-0 text-center',
        day_button: [
          'w-9 h-9 rounded-lg text-sm font-normal transition-colors focus:outline-none',
          'text-primary-700 hover:bg-primary-100',
        ].join(' '),

        selected:
          '[&>button]:bg-primary-500 [&>button]:text-white [&>button]:font-semibold [&>button]:hover:bg-primary-600 [&>button]:rounded-lg',
        today: 'ring-1 ring-primary-400 rounded-lg',
        outside: 'opacity-35',
        disabled: 'opacity-25 cursor-not-allowed',
        hidden: 'invisible',
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation }) =>
          orientation === 'left' ? (
            <ChevronLeft className="w-4 h-4" />
          ) : (
            <ChevronRight className="w-4 h-4" />
          ),
        MonthCaption: MonthCaptionWithNav,
        Nav: () => null,
      }}
      {...props}
    />
  );
}
