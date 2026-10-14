/** Walkthroughs for the Shift Labels screen. */

export const ADD_SHIFT_LABEL_STEPS = [
  {
    id: 'open-dialog',
    selector: '[data-tour="shift-labels-add-button"]',
    title: 'Click "Add Shift Label"',
    body: 'The button is at the top right of the Shift Labels screen.',
    advanceOnClick: true,
  },
  {
    id: 'title',
    selector: '[data-tour="add-shift-label-title"]',
    title: 'Name the label',
    body: 'Give it a short, recognisable title such as "On call" — this is the text shown on the shift itself.',
    waitingHint: 'Click "Add Shift Label" to open the form.',
  },
  {
    id: 'colour',
    selector: '[data-tour="add-shift-label-color"]',
    title: 'Pick a colour',
    body: 'Choose a preset or set your own. Shifts carrying this label show it in this colour on the schedule, and the preview shows exactly how it will look.',
  },
  {
    id: 'save',
    selector: '[data-tour="add-shift-label-save"]',
    title: 'Save the label',
    body: 'Click "Add Shift Label". It can now be attached to default and custom shifts.',
    advanceOnClick: true,
  },
];

export const DELETE_SHIFT_LABEL_STEPS = [
  {
    id: 'edit',
    selector: '[data-tour="shift-label-edit-button"]',
    title: 'Open the label',
    body: 'Labels are deleted from inside the edit form. Click the pencil icon on the one you want to remove.',
    advanceOnClick: true,
    waitingHint: 'There are no shift labels yet — add one first.',
  },
  {
    id: 'delete-button',
    selector: '[data-tour="shift-label-delete-button"]',
    title: 'Click "Delete Shift Label"',
    body: 'The delete button is at the bottom left of the edit form.',
    advanceOnClick: true,
    waitingHint: 'Open a label with the pencil icon first.',
  },
  {
    id: 'confirm',
    selector: '[data-tour="shift-label-delete-confirm"]',
    title: 'Confirm the deletion',
    body: 'Click "Delete Shift Label" to finish. Shifts already saved with this label keep showing it.',
    advanceOnClick: true,
  },
];
