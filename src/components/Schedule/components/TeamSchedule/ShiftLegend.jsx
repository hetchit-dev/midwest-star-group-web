import React from 'react';
import { Clock } from 'lucide-react';

const ShiftLegend = () => {
  return (
    <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm bg-surface border border-border rounded-lg shadow-sm p-4">
      <div className="flex items-center gap-2">
        <Clock className="w-4 h-4 text-muted-dark" />
        <span className="font-medium text-primary-700">Shift Types:</span>
      </div>
      <div className="flex items-center gap-2">
        <div className="w-4 h-4 rounded bg-primary-700" />
        <span className="text-muted-dark">Default</span>
      </div>
      <div className="flex items-center gap-2">
        <div className="w-4 h-4 rounded bg-primary-200" />
        <span className="text-muted-dark">Modified</span>
      </div>
      <div className="flex items-center gap-2">
        <div className="w-4 h-4 rounded bg-primary-500" />
        <span className="text-muted-dark">Custom</span>
      </div>
    </div>
  );
};

export default ShiftLegend;
