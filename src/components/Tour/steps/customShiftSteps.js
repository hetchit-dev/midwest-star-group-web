import { SCHEDULE_ENTRY_STEPS } from './scheduleEntrySteps';

/**
 * The walkthrough for adding a custom shift, in the order the task is actually
 * carried out on the Schedule screen. Each `selector` points at a real control
 * marked with a `data-tour` attribute.
 *
 * `advanceOnClick` moves the tour on once the user performs the action, so the
 * tour follows them rather than the other way round. `waitingHint` explains
 * what to do when a step's target is not on screen yet — the Custom Shift
 * button, for instance, only exists once an employee is selected.
 */
export const CUSTOM_SHIFT_STEPS = [
  ...SCHEDULE_ENTRY_STEPS,
  {
    id: 'open-dialog',
    selector: '[data-tour="schedule-custom-shift-button"]',
    title: 'Click "Custom Shift"',
    body: 'A custom shift is a one-off for a single date. Use "Default Shift" instead when you want a repeating weekly pattern.',
    advanceOnClick: true,
    waitingHint:
      'Pick an employee first — this button appears once their schedule opens.',
  },
  {
    id: 'date',
    selector: '[data-tour="custom-shift-date"]',
    title: 'Choose the date',
    body: 'Pick the day the shift falls on. Dates in the past cannot be selected.',
    waitingHint: 'Click "Custom Shift" to open the form.',
  },
  {
    id: 'start-time',
    selector: '[data-tour="custom-shift-time"]',
    title: 'Set the start time',
    body: 'When the shift begins. If the date is today, times that have already passed are not offered.',
  },
  {
    id: 'duration',
    selector: '[data-tour="custom-shift-duration"]',
    title: 'Set the duration',
    body: 'How many hours the shift runs. The end time is worked out for you — check it in the Shift Preview just below.',
  },
  {
    id: 'labels',
    selector: '[data-tour="custom-shift-labels"]',
    title: 'Add labels (optional)',
    body: 'Attach any labels this shift needs. They appear on the schedule in the colour set for each label.',
  },
  {
    id: 'save',
    selector: '[data-tour="custom-shift-save"]',
    title: 'Save the shift',
    body: 'Click "Add Custom Shift" to finish. If it clashes with an existing shift you will see a warning instead — change the time and save again.',
    advanceOnClick: true,
  },
];

export default CUSTOM_SHIFT_STEPS;
