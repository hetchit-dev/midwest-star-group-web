import { useState } from 'react';
import { HelpCircle } from 'lucide-react';
import GuidedTour from './GuidedTour';

/**
 * Renders the "Help me…" links for a screen and runs whichever walkthrough is
 * picked. Each entry is `{ id, label, steps, onStart? }`; `onStart` lets a
 * screen put itself into the right state first, such as switching tabs.
 */
const TourLauncher = ({ tours = [], className = '' }) => {
  const [activeId, setActiveId] = useState(null);

  if (tours.length === 0) return null;

  const active = tours.find((tour) => tour.id === activeId);

  return (
    <>
      <div className={`flex flex-wrap items-center gap-x-5 gap-y-2 ${className}`}>
        {tours.map((tour) => (
          <button
            key={tour.id}
            type="button"
            onClick={() => {
              tour.onStart?.();
              setActiveId(tour.id);
            }}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary-500 hover:text-primary-700 hover:underline"
          >
            <HelpCircle className="w-4 h-4" />
            {tour.label}
          </button>
        ))}
      </div>

      {active && (
        <GuidedTour steps={active.steps} onClose={() => setActiveId(null)} />
      )}
    </>
  );
};

export default TourLauncher;
