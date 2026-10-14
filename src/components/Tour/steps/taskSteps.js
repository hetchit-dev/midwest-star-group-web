/** Walkthroughs for the Tasks screen. */

export const ADD_TASK_STEPS = [
  {
    id: 'open-dialog',
    selector: '[data-tour="tasks-add-button"]',
    title: 'Click "Add Task"',
    body: 'The button is at the top right of the Tasks screen.',
    advanceOnClick: true,
  },
  {
    id: 'title',
    selector: '[data-tour="add-task-title"]',
    title: 'Describe the task',
    body: 'Give it a clear title, such as "Check tire pressure", and add a description if it needs explaining. You can also attach shift labels, which employees can filter by.',
    waitingHint: 'Click "Add Task" to open the form.',
  },
  {
    id: 'save',
    selector: '[data-tour="add-task-save"]',
    title: 'Save the task',
    body: 'Click "Add Task". It starts as available and appears on every employee dashboard for someone to pick up.',
    advanceOnClick: true,
  },
];

export const DELETE_TASK_STEPS = [
  {
    id: 'edit',
    selector: '[data-tour="task-edit-button"]',
    title: 'Open the task',
    body: 'Tasks are deleted from inside the edit form. Click the pencil icon on the row you want to remove. Only available tasks can be edited — completed ones are kept as a record.',
    advanceOnClick: true,
    waitingHint: 'There are no available tasks to edit — add one first.',
  },
  {
    id: 'delete-button',
    selector: '[data-tour="task-delete-button"]',
    title: 'Click "Delete Task"',
    body: 'The delete button is at the bottom left of the edit form.',
    advanceOnClick: true,
    waitingHint: 'Open a task with the pencil icon first.',
  },
  {
    id: 'confirm',
    selector: '[data-tour="task-delete-confirm"]',
    title: 'Confirm the deletion',
    body: 'Click "Delete Task" to remove it. It will stop showing on every employee dashboard.',
    advanceOnClick: true,
  },
];
