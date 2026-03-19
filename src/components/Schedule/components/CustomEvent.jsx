const CustomEvent = ({ event }) => {
  const start = event.shift.start;
  const end = event.shift.end;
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
