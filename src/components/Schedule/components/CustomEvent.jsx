const normalizeTime = (timeStr) => {
  if (!timeStr) return '';
  const parts = timeStr.trim().split(' ');
  if (parts.length === 2) {
    // Strip a zero-padded single-digit hour (e.g. "04:00" → "4:00"),
    // regardless of how it was originally saved.
    const hour = parts[0].replace(/^0(\d:)/, '$1');
    return `${hour} ${parts[1].toUpperCase()}`;
  }
  return timeStr;
};

const CustomEvent = ({ event }) => {
  const start = normalizeTime(event.shift?.start);
  const end = normalizeTime(event.shift?.end);

  // Labels attached to the shift replace the Default/Modified/Custom tag;
  // shifts saved without labels keep showing their type.
  const labels = event.shift?.labels;
  let label = 'Default';
  if (event.type === 'modified') label = 'Modified';
  if (event.type === 'custom') label = 'Custom';
  if (Array.isArray(labels) && labels.length > 0) {
    label = labels.map((l) => l.title).join(', ');
  }

  return (
    <div className="px-1 py-0.5 leading-none overflow-hidden">
      <div className="font-semibold text-[8px] sm:text-[10px] truncate" title={label}>
        {label}
      </div>
      <div className="text-[7px] sm:text-[9px] truncate whitespace-nowrap">
        {start}–{end}
      </div>
    </div>
  );
};

export default CustomEvent;
