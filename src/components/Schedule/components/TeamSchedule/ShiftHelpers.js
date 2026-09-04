import moment from 'moment';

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
