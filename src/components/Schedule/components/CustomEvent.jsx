const normalizeTime = (timeStr) => {
  if (!timeStr) return '';
  const parts = timeStr.trim().split(' ');
  if (parts.length === 2) return `${parts[0]} ${parts[1].toUpperCase()}`;
  return timeStr;
};

const CustomEvent = ({ event }) => {
  const start = normalizeTime(event.shift.start);
  const end = normalizeTime(event.shift.end);
  let label = 'Default';
  if (event.type === 'modified') label = 'Modified';
  if (event.type === 'custom') label = 'Custom';
  return (
    <div className="text-xs">
      <div className="font-semibold text-[8px] sm:text-xs">{label}</div>

      <div className="flex flex-col sm:flex-row md:flex-col text-[7px] sm:text-xs">
        <span>{start} - </span>
        <span>{end}</span>
      </div>
    </div>
  );
};

export default CustomEvent;
