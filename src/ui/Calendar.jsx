import { DayPicker } from 'react-day-picker';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../lib/utils';
import 'react-day-picker/style.css';

export function Calendar({ className, classNames, showOutsideDays = true, ...props }) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn('p-3', className)}
      classNames={{
        months: 'flex flex-col sm:flex-row gap-2',
        month: 'flex flex-col gap-4',
        month_caption: 'flex justify-center pt-1 relative items-center w-full',
        caption_label: 'text-sm font-medium text-primary-700',
        nav: 'flex items-center gap-1',
        button_previous: 'absolute left-1 p-1 rounded-md border border-border bg-surface hover:bg-primary-50 text-primary-700 opacity-60 hover:opacity-100 transition-opacity',
        button_next: 'absolute right-1 p-1 rounded-md border border-border bg-surface hover:bg-primary-50 text-primary-700 opacity-60 hover:opacity-100 transition-opacity',
        month_grid: 'w-full border-collapse',
        weekdays: 'flex',
        weekday: 'text-muted-dark rounded-md w-8 font-normal text-[0.8rem] text-center',
        weeks: 'mt-2',
        week: 'flex w-full mt-1',
        day: 'relative p-0 text-center text-sm',
        day_button: 'w-8 h-8 rounded-md font-normal text-primary-700 hover:bg-primary-100 transition-colors aria-selected:opacity-100',
        selected: 'bg-primary-600 text-white rounded-md hover:bg-primary-700',
        today: 'bg-primary-50 text-primary-700 font-semibold rounded-md',
        outside: 'text-muted-dark opacity-50',
        disabled: 'text-muted-dark opacity-30',
        hidden: 'invisible',
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation }) =>
          orientation === 'left'
            ? <ChevronLeft className="w-4 h-4" />
            : <ChevronRight className="w-4 h-4" />,
      }}
      {...props}
    />
  );
}