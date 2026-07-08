// 1=descriptive  2=numeric  3=single-select  4=multi-select  5=media-upload
// 6=single-select-hours  7=multi-select-hours
export const TYPE = {
  DESCRIPTIVE: 1,
  NUMERIC: 2,
  SINGLE_SELECT: 3,
  SINGLE_SELECT_HOURS: 6,
  MULTI_SELECT: 4,
  MULTI_SELECT_HOURS: 7,
  MEDIA_UPLOAD: 5,
};

export function isAcknowledgement(q) {
  const byTitle = (q.title || '').toLowerCase().includes('acknowledge');
  const byMinSelect =
    q.questionType === TYPE.MULTI_SELECT &&
    q.minSelect != null &&
    (q.options || []).length > 0 &&
    q.minSelect >= (q.options || []).length;
  return byTitle || byMinSelect;
}

export function isRequired(q) {
  return q.questionType === TYPE.MEDIA_UPLOAD || isAcknowledgement(q);
}

const formatHoursEntry = (entry) => {
  if (!entry?.option) return '';
  const hasHours = entry.hours !== '' && entry.hours != null;
  return hasHours ? `${entry.option} (${entry.hours}h)` : entry.option;
};

/**
 * Renders a single/multi-select-with-hours answer as display text, e.g.
 * "Cleaning (2h), Restocking (1.5h)". Returns null for other question types
 * so callers can fall back to their own generic formatting.
 */
export function formatSelectHoursAnswer(questionType, answer) {
  if (questionType === TYPE.SINGLE_SELECT_HOURS) {
    return formatHoursEntry(answer);
  }
  if (questionType === TYPE.MULTI_SELECT_HOURS) {
    return (Array.isArray(answer) ? answer : []).map(formatHoursEntry).filter(Boolean).join(', ');
  }
  return null;
}
