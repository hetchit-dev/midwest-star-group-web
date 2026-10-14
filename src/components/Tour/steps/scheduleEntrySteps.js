/**
 * The opening steps every schedule walkthrough shares: get onto the individual
 * view and pick an employee. Kept in one place so the two tours cannot drift
 * apart as the Schedule screen changes.
 */
export const SCHEDULE_ENTRY_STEPS = [
  {
    id: 'individual-view',
    selector: '[data-tour="schedule-view-individual"]',
    title: 'Start on Individual Schedule',
    body: 'Shifts are set from the individual view. Click "Individual Schedule" if it is not already selected.',
    advanceOnClick: true,
  },
  {
    id: 'select-employee',
    selector: '[data-tour="schedule-employee-list"]',
    title: 'Select the employee',
    body: 'Choose who the shift is for. Use the search box above the list if there are a lot of names.',
    advanceOnClick: true,
    waitingHint: 'Switch to Individual Schedule to see the employee list.',
  },
];

export default SCHEDULE_ENTRY_STEPS;
