/** Returns a local YYYY-MM-DD string (used as Firestore date keys). */
export const toDateKey = (date) => {
  const d = new Date(date);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
};

export const getWeekStartKey = (date) => {
  const d = new Date(date);
  d.setDate(d.getDate() - d.getDay());
  return toDateKey(d);
};
