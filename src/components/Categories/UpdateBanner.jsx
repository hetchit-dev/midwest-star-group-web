import { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { Info } from 'lucide-react';
import { colors } from '../../constants/colors';
import { db } from '../../../firebase-config';
import { addHoursTo12h } from '../../utils/dateUtils';

const DEFAULT_SCHEDULED_TIME = '06:00';

const formatDate = (date) => {
  const options = {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  };
  return date.toLocaleDateString('en-US', options);
};

// Returns the calendar date/time-of-day (as observed in `timeZone`) for `date`.
const getZonedParts = (date, timeZone) => {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date);
  const map = {};
  parts.forEach(({ type, value }) => {
    map[type] = value;
  });
  return map;
};

// Next date (as a plain calendar date, no timezone conversion needed for
// display) that `scheduledTime` ("HH:mm") will run in `timeZone` — today if
// that time hasn't passed yet there, otherwise tomorrow.
const getNextRunDate = (scheduledTime, timeZone) => {
  const [schedHour, schedMinute] = scheduledTime.split(':').map(Number);
  const zoned = getZonedParts(new Date(), timeZone);
  const nowMinutes = Number(zoned.hour) * 60 + Number(zoned.minute);
  const schedMinutes = schedHour * 60 + schedMinute;

  const nextRunDate = new Date(
    Number(zoned.year),
    Number(zoned.month) - 1,
    Number(zoned.day),
  );
  if (nowMinutes >= schedMinutes) {
    nextRunDate.setDate(nextRunDate.getDate() + 1);
  }
  return nextRunDate;
};

export function UpdateBanner() {
  const [scheduledTime, setScheduledTime] = useState(DEFAULT_SCHEDULED_TIME);
  const [timeZone, setTimeZone] = useState(
    Intl.DateTimeFormat().resolvedOptions().timeZone,
  );

  useEffect(() => {
    const fetchScheduleConfig = async () => {
      try {
        const configDoc = await getDoc(doc(db, 'app-config', 'schedule'));
        if (!configDoc.exists()) return;
        const data = configDoc.data();
        if (data?.scheduledTime) setScheduledTime(data.scheduledTime);
        if (data?.timeZone) setTimeZone(data.timeZone);
      } catch (err) {
        console.error('Failed to load scheduler config:', err);
      }
    };

    fetchScheduleConfig();
  }, []);

  const nextRunDate = getNextRunDate(scheduledTime, timeZone);
  const displayTime = addHoursTo12h(scheduledTime);

  return (
    <div
      className="flex items-center gap-3 px-4 py-3 mb-4 rounded-lg"
      style={{
        backgroundColor: colors.tealBackground,
        borderLeft: `4px solid ${colors.secondary}`,
      }}
    >
      <Info className="w-5 h-5 flex-shrink-0" style={{ color: colors.secondary }} />
      <p className="text-sm" style={{ color: colors.primary }}>
        <span className="font-semibold">Important Notice:</span> All updates made today will take
        effect on <span className="font-semibold">{formatDate(nextRunDate)}</span> at{' '}
        <span className="font-semibold">{displayTime}</span> ({timeZone}).
      </p>
    </div>
  );
}
