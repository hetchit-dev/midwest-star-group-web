/**
 * Walkthroughs for the Categories screen. Questions live inside a category, so
 * every question task starts by selecting one.
 */

const SELECT_CATEGORY_STEP = {
  id: 'select-category',
  selector: '[data-tour="categories-list"]',
  title: 'Select the category',
  body: 'Click the category you want to work in. Its questions open in the panel on the right.',
  advanceOnClick: true,
  waitingHint: 'Add a category first — there are none to select yet.',
};

export const ADD_CATEGORY_STEPS = [
  {
    id: 'open-dialog',
    selector: '[data-tour="categories-add-button"]',
    title: 'Click "Add"',
    body: 'The Add button sits at the top of the Categories list on the left.',
    advanceOnClick: true,
  },
  {
    id: 'details',
    selector: '[data-tour="add-category-title"]',
    title: 'Name the category',
    body: 'Give it a clear title, such as "Vehicle Exterior Inspection". You can also add a description, the hours it covers and the amount it pays.',
    waitingHint: 'Click "Add" to open the form.',
  },
  {
    id: 'save',
    selector: '[data-tour="add-category-save"]',
    title: 'Save the category',
    body: 'Click "Add Category". It appears in the list straight away, ready for questions.',
    advanceOnClick: true,
  },
];

export const ADD_QUESTION_STEPS = [
  SELECT_CATEGORY_STEP,
  {
    id: 'open-dialog',
    selector: '[data-tour="category-add-question-button"]',
    title: 'Click "Add Question"',
    body: 'This button is in the header of the question panel, on the right.',
    advanceOnClick: true,
    waitingHint: 'Select a category first — the button appears once one is open.',
  },
  {
    id: 'question',
    selector: '[data-tour="add-question-text"]',
    title: 'Write the question',
    body: 'Enter what the employee will be asked, then choose the answer type below — yes/no, a number, a photo, and so on. Some types let you add options.',
    waitingHint: 'Click "Add Question" to open the form.',
  },
  {
    id: 'save',
    selector: '[data-tour="add-question-save"]',
    title: 'Save the question',
    body: 'Click "Add Question" to finish. Questions can be reordered later by dragging them in the list.',
    advanceOnClick: true,
  },
];

export const DELETE_CATEGORY_STEPS = [
  SELECT_CATEGORY_STEP,
  {
    id: 'delete-button',
    selector: '[data-tour="category-delete-button"]',
    title: 'Click the delete icon',
    body: 'The red bin icon sits in the question panel header, next to the edit icon.',
    advanceOnClick: true,
    waitingHint: 'Select a category first — the action appears once one is open.',
  },
  {
    id: 'confirm',
    selector: '[data-tour="delete-category-confirm"]',
    title: 'Confirm the deletion',
    body: 'Deleting a category also deletes every question inside it, and cannot be undone. Click "Delete Category" only if you are sure.',
    advanceOnClick: true,
    waitingHint: 'Click the bin icon to open the confirmation.',
  },
];

export const DELETE_QUESTION_STEPS = [
  SELECT_CATEGORY_STEP,
  {
    id: 'edit-question',
    selector: '[data-tour="question-edit-button"]',
    title: 'Open the question',
    body: 'Questions are deleted from inside the edit form. Click the pencil icon on the question you want to remove.',
    advanceOnClick: true,
    waitingHint: 'Select a category that has questions in it.',
  },
  {
    id: 'delete-button',
    selector: '[data-tour="question-delete-button"]',
    title: 'Click "Delete Question"',
    body: 'The delete button is at the bottom left of the edit form.',
    advanceOnClick: true,
    waitingHint: 'Open a question with the pencil icon first.',
  },
  {
    id: 'confirm',
    selector: '[data-tour="delete-question-confirm"]',
    title: 'Confirm the deletion',
    body: 'Click "Delete Question" to remove it for good. This cannot be undone.',
    advanceOnClick: true,
  },
];
