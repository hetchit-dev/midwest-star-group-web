import { SCHEDULE_ENTRY_STEPS } from './scheduleEntrySteps';

/**
 * The walkthrough for setting a default shift — the repeating weekly pattern,
 * as opposed to the one-off custom shift. Steps follow the order the task is
 * actually carried out in the dialog.
 */
export const DEFAULT_SHIFT_STEPS = [
  ...SCHEDULE_ENTRY_STEPS,
  {
    id: 'open-dialog',
    selector: '[data-tour="schedule-default-shift-button"]',
    title: 'Click "Default Shift"',
    body: 'A default shift sets the regular pattern for a week. Use "Custom Shift" instead for a one-off on a single date.',
    advanceOnClick: true,
    waitingHint:
      'Pick an employee first — this button appears once their schedule opens.',
  },
  {
    id: 'week',
    selector: '[data-tour="default-shift-week"]',
    title: 'Pick the week',
    body: 'Defaults are set a week at a time. Choose the week you want to schedule — weeks in the past cannot be selected.',
    waitingHint: 'Click "Default Shift" to open the form.',
  },
  {
    id: 'days',
    selector: '[data-tour="default-shift-days"]',
    title: 'Tick the working days',
    body: 'Check each day the employee works that week. Days that have already passed, or that have a shift running right now, are locked and cannot be changed.',
  },
  {
    id: 'day-config',
    selector: '[data-tour="default-shift-day-config"]',
    title: 'Set the hours for a day',
    body: 'Click a ticked day to expand it, then set its start time, duration and any labels. Each day can have different hours.',
    waitingHint:
      'Tick a day and click its row to expand it — the hours appear inside.',
  },
  {
    id: 'more-weeks',
    selector: '[data-tour="default-shift-weeks-pending"]',
    title: 'Add more weeks (optional)',
    body: 'Your changes are kept as you move between weeks, so you can go back to the week picker and give another week a different schedule. Every week listed here is saved together.',
    waitingHint: 'Tick at least one day — the weeks you have set up appear here.',
  },
  {
    id: 'save',
    selector: '[data-tour="default-shift-save"]',
    title: 'Save the schedule',
    body: 'Click Save to write every week you set up. The button shows the count when more than one week is ready.',
    advanceOnClick: true,
  },
];

export default DEFAULT_SHIFT_STEPS;
