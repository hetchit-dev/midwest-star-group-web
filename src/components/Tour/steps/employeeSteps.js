/** Walkthroughs for a single employee's detail screen. */

export const DELETE_EMPLOYEE_STEPS = [
  {
    id: 'delete-button',
    selector: '[data-tour="employee-delete-button"]',
    title: 'Click "Delete Employee"',
    body: 'The button sits at the top right of this screen, under the Active toggle.',
    advanceOnClick: true,
    waitingHint: 'This employee has already been deleted.',
  },
  {
    id: 'notice',
    selector: '[data-tour="employee-delete-notice"]',
    title: 'Read what deleting does',
    body: 'The notice explains it in full: they stop appearing in the Employees and Schedule lists, but nothing is erased — their logs, wallet, earnings and trainings are all kept, and the record can be restored later.',
    waitingHint: 'Click "Delete Employee" to open the confirmation.',
  },
  {
    id: 'confirm',
    selector: '[data-tour="employee-delete-confirm"]',
    title: 'Confirm the deletion',
    body: 'Click "Delete Employee" to finish. You will be taken back to the Employees list, where they no longer appear.',
    advanceOnClick: true,
  },
];

export const ASSIGN_TRAINING_STEPS = [
  {
    id: 'trainings-tab',
    selector: '[data-tour="employee-trainings-tab"]',
    title: 'Open the Trainings tab',
    body: 'Each employee has their own list of assigned trainings here.',
    advanceOnClick: true,
  },
  {
    id: 'pick-training',
    selector: '[data-tour="employee-training-select"]',
    title: 'Choose a training',
    body: 'Open the dropdown and pick one. Trainings already assigned to this employee are not listed — add new ones on the Trainings screen first.',
    advanceOnClick: true,
    waitingHint: 'Open the Trainings tab to see the picker.',
  },
  {
    id: 'add',
    selector: '[data-tour="employee-training-add-button"]',
    title: 'Click "Add"',
    body: 'The training is assigned straight away and appears in the list below. The employee sees it on their own Trainings screen.',
    advanceOnClick: true,
  },
];
