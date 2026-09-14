import { getWeekStartKey } from '../../utils/dateUtils';

/**
 * Label filtering shared by the admin Tasks screen and the employee dashboard,
 * so both behave identically.
 */

/** Unique labels actually used by the given tasks, alphabetical. */
export const collectTaskLabels = (tasks = []) => {
  const byId = new Map();

  tasks.forEach((task) => {
    (task.labels || []).forEach((label) => {
      if (label?.id && !byId.has(label.id)) byId.set(label.id, label);
    });
  });

  return Array.from(byId.values()).sort((a, b) =>
    (a.title || '').localeCompare(b.title || ''),
  );
};

/** Tasks carrying any of the selected labels. No selection means no filter. */
export const filterTasksByLabels = (tasks = [], selectedIds = []) => {
  if (selectedIds.length === 0) return tasks;

  return tasks.filter((task) =>
    (task.labels || []).some((label) => selectedIds.includes(label.id)),
  );
};

export const formatCompletedBy = (task) => {
  const person = task?.completedBy;
  if (!person) return '';
  const name = `${person.firstName ?? ''} ${person.lastName ?? ''}`.trim();
  return name || person.email || 'Unknown';
};

export const formatCompletedAt = (task) => {
  if (!task?.completedAt) return '';
  const date = new Date(task.completedAt);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
};

export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/** The completion timestamp as a Date, or null when absent or unparseable. */
export const getCompletedDate = (task) => {
  if (!task?.completedAt) return null;
  const date = new Date(task.completedAt);
  return Number.isNaN(date.getTime()) ? null : date;
};

/**
 * Narrows completed tasks to a month and year. Either can be 'all' to widen
 * the range — a task with no usable completion date only survives when both
 * are 'all', since there is no period to place it in.
 */
export const filterTasksByPeriod = (tasks = [], month, year) => {
  if (month === 'all' && year === 'all') return tasks;

  return tasks.filter((task) => {
    const date = getCompletedDate(task);
    if (!date) return false;
    if (year !== 'all' && date.getFullYear() !== Number(year)) return false;
    if (month !== 'all' && date.getMonth() !== Number(month)) return false;
    return true;
  });
};

/** Years that completed tasks actually fall in, newest first, plus this year. */
export const collectCompletedYears = (tasks = []) => {
  const years = new Set([new Date().getFullYear()]);

  tasks.forEach((task) => {
    const date = getCompletedDate(task);
    if (date) years.add(date.getFullYear());
  });

  return Array.from(years).sort((a, b) => b - a);
};

/**
 * Narrows completed tasks to the Sunday–Saturday week starting at `weekKey`.
 * A task with no usable completion date belongs to no week, so it drops out.
 */
export const filterTasksByWeek = (tasks = [], weekKey) => {
  if (!weekKey) return tasks;

  return tasks.filter((task) => {
    const date = getCompletedDate(task);
    return date ? getWeekStartKey(date) === weekKey : false;
  });
};
