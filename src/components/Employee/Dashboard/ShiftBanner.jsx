import { CalendarClock, Clock, Zap } from "lucide-react";

const formatTime = (date) =>
  date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

const formatDate = (date) =>
  date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

const ShiftBanner = ({ todayShift, nextShift, now }) => {
  if (!todayShift && !nextShift) return null;

  if (todayShift) {
    const isActive   = todayShift.start <= now && todayShift.end > now;
    const isUpcoming = todayShift.start > now;
    const shiftName  = todayShift.shift?.name || todayShift.title || "Shift";

    if (isActive) {
      return (
        <div className="mb-6 flex items-center gap-3 px-4 py-3 rounded-lg bg-primary-50 border border-primary-200">
          <Zap className="w-5 h-5 text-primary-600 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-primary-700">{shiftName} — currently ongoing</p>
            <p className="text-xs text-primary-600 mt-0.5">
              {formatTime(todayShift.start)} – {formatTime(todayShift.end)}
            </p>
          </div>
          <span className="shrink-0 text-xs font-medium px-2 py-1 rounded-full bg-primary-600 text-white">
            Live
          </span>
        </div>
      );
    }

    if (isUpcoming) {
      return (
        <div className="mb-6 flex items-center gap-3 px-4 py-3 rounded-lg bg-blue-50 border border-blue-200">
          <CalendarClock className="w-5 h-5 text-blue-600 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-blue-700">Today's shift — {shiftName}</p>
            <p className="text-xs text-blue-600 mt-0.5">
              Starts at {formatTime(todayShift.start)} – {formatTime(todayShift.end)}
            </p>
          </div>
          <span className="shrink-0 text-xs font-medium px-2 py-1 rounded-full bg-blue-500 text-white">
            Upcoming
          </span>
        </div>
      );
    }

    return (
      <div className="mb-6 flex items-center gap-3 px-4 py-3 rounded-lg bg-gray-50 border border-gray-200">
        <Clock className="w-5 h-5 text-gray-500 shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-700">Today's shift — {shiftName}</p>
          <p className="text-xs text-gray-500 mt-0.5">
            {formatTime(todayShift.start)} – {formatTime(todayShift.end)}
          </p>
        </div>
        <span className="shrink-0 text-xs font-medium px-2 py-1 rounded-full bg-gray-400 text-white">
          Ended
        </span>
      </div>
    );
  }

  return (
    <div className="mb-6 flex items-center gap-3 px-4 py-3 rounded-lg bg-yellow-50 border border-yellow-200">
      <CalendarClock className="w-5 h-5 text-yellow-600 shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-yellow-700">
          Next shift — {nextShift.shift?.name || nextShift.title || "Shift"}
        </p>
        <p className="text-xs text-yellow-600 mt-0.5">
          {formatDate(nextShift.start)} · {formatTime(nextShift.start)} – {formatTime(nextShift.end)}
        </p>
      </div>
    </div>
  );
};

export default ShiftBanner;
