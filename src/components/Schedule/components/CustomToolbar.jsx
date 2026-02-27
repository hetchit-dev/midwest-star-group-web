import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import React from 'react';

const CustomToolbar = ({ label, onNavigate }) => {
  return (
    <div className="flex flex-col sm:flex-row items-center mb-6 pb-4 border-b border-border">
      {/* First line: Today + arrows */}
      <div className="flex gap-2 justify-center sm:justify-start mb-2 sm:mb-0 mr-5">
        <button
          onClick={() => onNavigate('TODAY')}
          className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-md hover:bg-primary-600 transition"
        >
          <Calendar className="w-4 h-4" />
          Today
        </button>

        <button
          onClick={() => onNavigate('PREV')}
          className="p-2 bg-muted rounded-md hover:bg-primary-50"
        >
          <ChevronLeft className="w-5 h-5 text-primary-700" />
        </button>

        <button
          onClick={() => onNavigate('NEXT')}
          className="p-2 bg-muted rounded-md hover:bg-primary-50"
        >
          <ChevronRight className="w-5 h-5 text-primary-700" />
        </button>
      </div>

      {/* Second line: Month/Year label */}
      <h2 className="text-xl font-semibold text-primary-700 w-full text-center md:text-left">
        {label}
      </h2>
    </div>
  );
};

export default CustomToolbar;
