import moment from 'moment';

export const getShiftBorderColor = (shiftType) => {
  switch (shiftType) {
    case 'custom':
      return 'var(--color-primary-500)';
    case 'modified':
      return 'var(--color-primary-900)';
    default:
      return 'var(--color-primary-700)';
  }
};

export const getShiftBgClass = (shiftType) => {
  switch (shiftType) {
    case 'custom':
      return 'bg-primary-50';
    case 'modified':
      return 'bg-primary-100';
    default:
      return 'bg-primary-50/50';
  }
};

export const getShiftBadgeClass = (shiftType) => {
  switch (shiftType) {
    case 'custom':
      return 'bg-primary-500 text-white';
    case 'modified':
      return 'bg-primary-300 text-white';
    default:
      return 'bg-primary-700 text-white';
  }
};

export const getShiftLabel = (shiftType) => {
  switch (shiftType) {
    case 'custom':
      return 'Custom';
    case 'modified':
      return 'Modified';
    default:
      return 'Default';
  }
};

export const isToday = (date) => {
  const today = new Date();
  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
};

export const formatTime = (time) => {
  if (!time) return '';
  if (/AM|PM/i.test(time)) return time;
  return moment(time, 'HH:mm').format('h:mm A');
};
