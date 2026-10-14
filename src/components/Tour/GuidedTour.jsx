import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, ArrowRight, Check, X, Loader2 } from 'lucide-react';

const SPOTLIGHT_PADDING = 8;
const TOOLTIP_WIDTH = 330;
const GAP = 14;

const sameRect = (a, b) =>
  a &&
  b &&
  a.top === b.top &&
  a.left === b.left &&
  a.width === b.width &&
  a.height === b.height;

/**
 * Places the tooltip beside the highlighted element, flipping above when there
 * is no room below and clamping so it never leaves the viewport.
 */
const getTooltipPosition = (rect) => {
  const { innerWidth, innerHeight } = window;

  if (!rect) {
    return {
      top: innerHeight / 2 - 90,
      left: Math.max(16, innerWidth / 2 - TOOLTIP_WIDTH / 2),
    };
  }

  const below = rect.top + rect.height + GAP;
  const fitsBelow = below + 190 < innerHeight;

  const top = fitsBelow
    ? below
    : Math.max(16, rect.top - GAP - 190);

  const left = Math.min(
    Math.max(16, rect.left + rect.width / 2 - TOOLTIP_WIDTH / 2),
    innerWidth - TOOLTIP_WIDTH - 16,
  );

  return { top, left };
};

/**
 * A step-by-step walkthrough drawn over the live UI. Each step points at a real
 * element via `selector`, so the user carries out the actual task rather than
 * reading about it. The overlay never swallows clicks — only the tooltip is
 * interactive — so the app underneath stays usable while the tour runs.
 */
const GuidedTour = ({ steps, onClose }) => {
  const [index, setIndex] = useState(0);
  const [rect, setRect] = useState(null);
  const rectRef = useRef(null);

  const step = steps[index];
  const isLast = index === steps.length - 1;

  // The target moves as dialogs open and the page scrolls, so its position is
  // tracked every frame rather than measured once.
  useEffect(() => {
    if (!step) return undefined;

    let frame;

    const track = () => {
      const element = document.querySelector(step.selector);

      if (element) {
        const box = element.getBoundingClientRect();
        const next = {
          top: box.top,
          left: box.left,
          width: box.width,
          height: box.height,
        };
        if (!sameRect(rectRef.current, next)) {
          rectRef.current = next;
          setRect(next);
        }
      } else if (rectRef.current !== null) {
        rectRef.current = null;
        setRect(null);
      }

      frame = requestAnimationFrame(track);
    };

    frame = requestAnimationFrame(track);
    return () => cancelAnimationFrame(frame);
  }, [step]);

  // Bring the target into view when a step begins.
  useEffect(() => {
    if (!step) return;
    const element = document.querySelector(step.selector);
    element?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [step]);

  // Steps that represent an action move on once the user performs it.
  useEffect(() => {
    if (!step?.advanceOnClick) return undefined;

    const handleClick = (event) => {
      const element = document.querySelector(step.selector);
      if (!element || !element.contains(event.target)) return;

      // Let the app handle the click first, so the next target exists.
      window.setTimeout(() => {
        setIndex((current) => {
          // Acting on the final step finishes the tour — its target (the form)
          // is gone by now, so there is nothing left to point at.
          if (current >= steps.length - 1) {
            onClose();
            return current;
          }
          return current + 1;
        });
      }, 220);
    };

    document.addEventListener('click', handleClick, true);
    return () => document.removeEventListener('click', handleClick, true);
  }, [step, steps.length, onClose]);

  useEffect(() => {
    const handleKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose]);

  if (!step) return null;

  const { top, left } = getTooltipPosition(rect);

  return createPortal(
    <div className="fixed inset-0 z-[60] pointer-events-none">
      {/* Spotlight — the huge shadow dims everything except this cut-out */}
      {rect ? (
        <div
          className="absolute rounded-lg transition-all duration-200"
          style={{
            top: rect.top - SPOTLIGHT_PADDING,
            left: rect.left - SPOTLIGHT_PADDING,
            width: rect.width + SPOTLIGHT_PADDING * 2,
            height: rect.height + SPOTLIGHT_PADDING * 2,
            boxShadow:
              '0 0 0 9999px rgba(15, 23, 42, 0.5), 0 0 0 2px var(--color-primary-500)',
          }}
        />
      ) : (
        <div className="absolute inset-0 bg-slate-900/50" />
      )}

      {/* Tooltip */}
      <div
        className="absolute pointer-events-auto rounded-xl bg-surface border border-border shadow-2xl p-4"
        style={{ top, left, width: TOOLTIP_WIDTH }}
      >
        <div className="flex items-start justify-between gap-3 mb-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-primary-500">
            Step {index + 1} of {steps.length}
          </p>
          <button
            onClick={onClose}
            aria-label="Close tutorial"
            className="text-muted-dark hover:text-primary-700 -mt-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <h3 className="text-sm font-semibold text-primary-700 mb-1">
          {step.title}
        </h3>
        <p className="text-xs leading-relaxed text-muted-dark">{step.body}</p>

        {/* Shown when the step's target is not on screen yet */}
        {!rect && step.waitingHint && (
          <p className="mt-2 flex items-start gap-1.5 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-md px-2 py-1.5">
            <Loader2 className="w-3 h-3 mt-0.5 shrink-0 animate-spin" />
            {step.waitingHint}
          </p>
        )}

        <div className="flex items-center justify-between gap-2 mt-4">
          <button
            onClick={onClose}
            className="text-xs font-medium text-muted-dark hover:text-primary-700"
          >
            Skip tutorial
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIndex((i) => Math.max(0, i - 1))}
              disabled={index === 0}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-border text-xs font-medium text-primary-700 hover:bg-primary-50 disabled:opacity-40 disabled:hover:bg-transparent"
            >
              <ArrowLeft className="w-3 h-3" />
              Back
            </button>

            {isLast ? (
              <button
                onClick={onClose}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-primary-500 text-white text-xs font-medium hover:bg-primary-600"
              >
                <Check className="w-3 h-3" />
                Done
              </button>
            ) : (
              <button
                onClick={() => setIndex((i) => Math.min(steps.length - 1, i + 1))}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-primary-500 text-white text-xs font-medium hover:bg-primary-600"
              >
                Next
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default GuidedTour;
