import { DayPicker } from 'react-day-picker';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../lib/utils';

export function Calendar({ className, classNames, showOutsideDays = true, ...props }) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn('p-5', className)}
      classNames={{
        months: 'flex flex-col sm:flex-row gap-4',
        month: 'flex flex-col gap-3 w-full',

        // Header: label centered, nav absolutely overlaid with pointer-events-none
        // so it never blocks clicks on the grid below
        month_caption: 'relative flex items-center justify-center h-10 w-full',
        caption_label: 'text-sm font-semibold text-primary-700 z-10 pointer-events-none select-none',
        nav: 'absolute inset-0 flex items-center justify-between pointer-events-none pt-2',

        button_previous: [
          'pointer-events-auto',
          'w-8 h-8 flex items-center justify-center rounded-lg',
          'text-primary-500 bg-primary-50 hover:bg-primary-100 transition-colors',
        ].join(' '),
        button_next: [
          'pointer-events-auto',
          'w-8 h-8 flex items-center justify-center rounded-lg',
          'text-primary-500 bg-primary-50 hover:bg-primary-100 transition-colors',
        ].join(' '),

        // Table layout — padding cannot go on <tr>/<thead>, so
        // we space the grid away from the edges via the outer p-5 container.
        month_grid: 'w-full border-collapse mt-2',
        weekdays: 'flex',
        weekday: 'w-9 h-8 text-[0.72rem] font-semibold text-primary-400 text-center',
        weeks: 'flex flex-col gap-0.5 mt-1',
        week: 'flex',

        day: 'relative p-0 text-center',
        day_button: [
          'w-9 h-9 rounded-lg text-sm font-normal transition-colors focus:outline-none',
          'text-primary-700 hover:bg-primary-100',
        ].join(' '),

        selected: '[&>button]:bg-primary-500 [&>button]:text-white [&>button]:font-semibold [&>button]:hover:bg-primary-600 [&>button]:rounded-lg',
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
      }}
      {...props}
    />
  );
}
