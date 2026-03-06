import moment from 'moment';
import React from 'react';

const CustomEvent = ({ event }) => {
  const start = moment(event.start).format('h:mm A');
  const end = moment(event.end).format('h:mm A');
  let label = 'Default';
  if (event.shift.type === 'custom') label = 'Custom';
  if (event.shift.isModified) label = 'Modified';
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
