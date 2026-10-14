/** Walkthroughs for the Trainings catalog screen. */

export const ADD_TRAINING_STEPS = [
  {
    id: 'open-dialog',
    selector: '[data-tour="trainings-add-button"]',
    title: 'Click "Add Training"',
    body: 'The button is at the top right of the Trainings screen.',
    advanceOnClick: true,
  },
  {
    id: 'details',
    selector: '[data-tour="add-training-title"]',
    title: 'Name the training',
    body: 'Give it a clear title, such as "Safety Orientation", and describe what it covers so the right one is easy to pick later.',
    waitingHint: 'Click "Add Training" to open the form.',
  },
  {
    id: 'save',
    selector: '[data-tour="add-training-save"]',
    title: 'Save the training',
    body: 'Click "Add Training". It can now be assigned to employees from their detail screen.',
    advanceOnClick: true,
  },
];

export const DELETE_TRAINING_STEPS = [
  {
    id: 'edit',
    selector: '[data-tour="training-edit-button"]',
    title: 'Open the training',
    body: 'Trainings are deleted from inside the edit form. Click the pencil icon on the one you want to remove.',
    advanceOnClick: true,
    waitingHint: 'There are no trainings yet — add one first.',
  },
  {
    id: 'delete-button',
    selector: '[data-tour="training-delete-button"]',
    title: 'Click "Delete Training"',
    body: 'The delete button is at the bottom left of the edit form.',
    advanceOnClick: true,
    waitingHint: 'Open a training with the pencil icon first.',
  },
  {
    id: 'confirm',
    selector: '[data-tour="training-delete-confirm"]',
    title: 'Confirm the deletion',
    body: 'Click "Delete Training" to remove it from the catalog. Employees it was already assigned to keep their copy.',
    advanceOnClick: true,
  },
];
