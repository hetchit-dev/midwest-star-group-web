const normalizeTime = (timeStr) => {
  if (!timeStr) return '';
  const parts = timeStr.trim().split(' ');
  if (parts.length === 2) return `${parts[0]} ${parts[1].toUpperCase()}`;
  return timeStr;
};

const CustomEvent = ({ event }) => {
  const start = normalizeTime(event.shift?.start);
  const end = normalizeTime(event.shift?.end);
  let label = 'Default';
  if (event.type === 'modified') label = 'Modified';
  if (event.type === 'custom') label = 'Custom';
  return (
    <div className="px-1 py-0.5 leading-none overflow-hidden">
      <div className="font-semibold text-[8px] sm:text-[10px] truncate">{label}</div>
      <div className="text-[7px] sm:text-[9px] truncate whitespace-nowrap">
        {start}–{end}
      </div>
    </div>
  );
};

export default CustomEvent;
