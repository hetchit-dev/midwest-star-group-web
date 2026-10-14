import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { toDateKey } from "../../utils/dateUtils";
import { getLabelChipStyle, getLabelColor } from "../../utils/labelColors";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];

const formatTime = (d) =>
  d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

const formatDuration = (start, end) => {
  const hrs = (end - start) / 36e5;
  return hrs % 1 === 0 ? `${hrs}h` : `${hrs.toFixed(1)}h`;
};

function shiftTypeColors(type, isPast) {
  if (isPast) {
    return {
      bar:   "bg-gray-300",
      card:  "bg-gray-50 border-gray-200",
      title: "text-gray-500",
      time:  "text-gray-400",
      badge: "bg-gray-100 text-gray-500",
      dot:   "bg-gray-300",
    };
  }
  switch (type) {
    case "modified":
      return {
        bar:   "bg-primary-600",
        card:  "bg-primary-50 border-primary-200",
        title: "text-primary-800",
        time:  "text-primary-600",
        badge: "bg-primary-600 text-white",
        dot:   "bg-primary-600",
      };
    case "custom":
      return {
        bar:   "bg-teal-400",
        card:  "bg-teal-50 border-teal-200",
        title: "text-teal-800",
        time:  "text-teal-600",
        badge: "bg-teal-100 text-teal-700",
        dot:   "bg-teal-400",
      };
    default:
      return {
        bar:   "bg-primary-400",
        card:  "bg-white border-primary-200",
        title: "text-primary-700",
        time:  "text-primary-500",
        badge: "bg-primary-50 text-primary-600",
        dot:   "bg-primary-400",
      };
  }
}

function getShiftName(event) {
  return (
    event.shift?.name ||
    (event.type === "modified"
      ? "Modified Shift"
      : event.type === "custom"
        ? "Custom Shift"
        : "Shift")
  );
}

function getTypeBadge(type) {
  if (type === "modified") return "Modified";
  if (type === "custom")   return "Custom";
  return "Default";
}

function buildMonthGrid(date) {
  const y = date.getFullYear();
  const m = date.getMonth();
  const startDow = new Date(y, m, 1).getDay();
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  return Array.from({ length: 42 }, (_, i) => {
    const dayNum = i - startDow + 1;
    return {
      date: new Date(y, m, dayNum),
      inMonth: dayNum >= 1 && dayNum <= daysInMonth,
    };
  });
}

const ShiftCard = ({ event, now }) => {
  const isPast = event.end < now;
  const c = shiftTypeColors(event.type, isPast);
  const name = getShiftName(event);
  // Labels attached to the shift replace the Default/Modified/Custom badge;
  // shifts saved without labels keep showing their type.
  const labels = Array.isArray(event.shift?.labels) ? event.shift.labels : [];
  const badge = getTypeBadge(event.type);
  const dur = formatDuration(event.start, event.end);

  return (
    <div
      className={`flex items-stretch rounded-xl border overflow-hidden transition-opacity ${
        isPast ? "opacity-50" : ""
      } ${c.card}`}
    >
      <div className={`w-1 shrink-0 ${c.bar}`} />
      <div className="flex items-center gap-3 px-4 py-3 flex-1 min-w-0">
        <div className="flex-1 min-w-0">
          <p className={`font-semibold text-sm truncate ${c.title}`}>{name}</p>
          <p className={`text-xs mt-0.5 ${c.time}`}>
            {formatTime(event.start)} – {formatTime(event.end)}
            <span className="ml-2 opacity-60">{dur}</span>
          </p>
          {labels.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {labels.map((label) => (
                <span
                  key={label.id}
                  className="text-[10px] font-semibold px-2 py-0.5 rounded-full border"
                  style={getLabelChipStyle(getLabelColor(label))}
                >
                  {label.title}
                </span>
              ))}
            </div>
          )}
        </div>
        {labels.length === 0 && (
          <span className={`shrink-0 text-xs font-semibold px-2.5 py-1 rounded-full ${c.badge}`}>
            {badge}
          </span>
        )}
      </div>
    </div>
  );
};

const EmployeeCalendar = ({ events, currentDate, onNavigate }) => {
  const now = new Date();
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayStr = toDateKey(todayMidnight);

  const [selectedDate, setSelectedDate] = useState(todayStr);

  const cells = buildMonthGrid(currentDate);

  const eventsByDate = {};
  events.forEach((e) => {
    const key = toDateKey(e.start);
    if (!eventsByDate[key]) eventsByDate[key] = [];
    eventsByDate[key].push(e);
  });

  const navigate = (delta) => {
    const d = new Date(currentDate);
    d.setMonth(d.getMonth() + delta);
    onNavigate(d);
  };

  const currentMonthPrefix = `${currentDate.getFullYear()}-${String(
    currentDate.getMonth() + 1,
  ).padStart(2, "0")}`;

  const monthShifts = events
    .filter((e) => toDateKey(e.start).startsWith(currentMonthPrefix))
    .sort((a, b) => a.start - b.start);

  // Build agenda groups: if a date is selected, show only that date; else show whole month
  const agendaEvents =
    selectedDate && eventsByDate[selectedDate]
      ? eventsByDate[selectedDate]
      : monthShifts;

  const agendaGroups = [];
  agendaEvents.forEach((event) => {
    const dateStr = toDateKey(event.start);
    const last = agendaGroups[agendaGroups.length - 1];
    if (last && last.dateStr === dateStr) {
      last.shifts.push(event);
    } else {
      agendaGroups.push({ dateStr, date: event.start, shifts: [event] });
    }
  });

  const isCurrentMonth =
    currentDate.getFullYear() === now.getFullYear() &&
    currentDate.getMonth() === now.getMonth();

  const upcomingCount = monthShifts.filter((e) => e.end >= now).length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-5 items-start">

      {/* ─── Left panel: month calendar ─── */}
      <div className="bg-surface rounded-2xl border border-border shadow-sm overflow-hidden">

        {/* Month navigation */}
        <div className="flex items-center justify-between px-4 py-4 border-b border-border">
          <button
            onClick={() => navigate(-1)}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-muted transition text-primary-700"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="flex flex-col items-center gap-1">
            <span className="text-sm font-bold text-primary-700">
              {MONTHS[currentDate.getMonth()]} {currentDate.getFullYear()}
            </span>
            {!isCurrentMonth && (
              <button
                onClick={() => {
                  onNavigate(new Date());
                  setSelectedDate(todayStr);
                }}
                className="text-[10px] font-semibold text-primary-500 hover:text-primary-700 transition"
              >
                Back to today
              </button>
            )}
          </div>
          <button
            onClick={() => navigate(1)}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-muted transition text-primary-700"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Weekday headers */}
        <div className="grid grid-cols-7 px-3 pt-3 pb-1">
          {WEEKDAYS.map((d) => (
            <div
              key={d}
              className="text-center text-xs font-semibold text-muted-dark"
            >
              {d}
            </div>
          ))}
        </div>

        {/* Day grid */}
        <div className="grid grid-cols-7 gap-y-1 px-3 pb-4">
          {cells.map(({ date, inMonth }, i) => {
            const dateStr = toDateKey(date);
            const dayEvents = eventsByDate[dateStr] || [];
            const hasShift = inMonth && dayEvents.length > 0;
            const isToday = dateStr === todayStr;
            const isPast = date < todayMidnight;
            const isSelected = dateStr === selectedDate;

            return (
              <button
                key={i}
                onClick={() => {
                  if (!inMonth) return;
                  setSelectedDate(isSelected ? null : dateStr);
                }}
                className={`flex flex-col items-center justify-start pt-1 pb-1.5 gap-1 rounded-lg transition-colors ${
                  !inMonth
                    ? "cursor-default"
                    : isSelected
                      ? "bg-primary-600"
                      : isToday
                        ? "bg-primary-50 hover:bg-primary-100"
                        : "hover:bg-muted"
                } ${!inMonth ? "opacity-0 pointer-events-none" : ""}`}
              >
                <span
                  className={`text-xs font-semibold leading-none ${
                    isSelected
                      ? "text-white"
                      : isToday
                        ? "text-primary-600 font-bold"
                        : isPast
                          ? "text-muted-dark/50"
                          : "text-primary-700"
                  }`}
                >
                  {date.getDate()}
                </span>

                {/* Shift dot indicator */}
                <span
                  className={`w-1.5 h-1.5 rounded-full transition-colors ${
                    hasShift
                      ? isSelected
                        ? "bg-white/70"
                        : isPast
                          ? "bg-muted-dark/30"
                          : "bg-primary-500"
                      : "bg-transparent"
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Month summary */}
        <div className="px-4 py-3 border-t border-border bg-muted/40">
          <p className="text-xs text-muted-dark text-center">
            {upcomingCount > 0
              ? `${upcomingCount} upcoming shift${upcomingCount !== 1 ? "s" : ""} this month`
              : monthShifts.length > 0
                ? "All shifts completed"
                : "No shifts this month"}
          </p>
        </div>
      </div>

      {/* ─── Right panel: agenda ─── */}
      <div className="bg-surface rounded-2xl border border-border shadow-sm overflow-hidden">

        {/* Panel header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div>
            <p className="text-sm font-bold text-primary-700">
              {selectedDate && eventsByDate[selectedDate]
                ? new Date(selectedDate + "T12:00:00").toLocaleDateString("en-US", {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                  })
                : `${MONTHS[currentDate.getMonth()]} Schedule`}
            </p>
            <p className="text-xs text-muted-dark mt-0.5">
              {agendaEvents.length} shift{agendaEvents.length !== 1 ? "s" : ""}
              {selectedDate && eventsByDate[selectedDate] ? "" : " this month"}
            </p>
          </div>
          {selectedDate && eventsByDate[selectedDate] && (
            <button
              onClick={() => setSelectedDate(null)}
              className="text-xs font-semibold text-primary-500 hover:text-primary-700 transition"
            >
              Show all
            </button>
          )}
        </div>

        {/* Agenda content */}
        {agendaGroups.length === 0 ? (
          <div className="py-20 text-center">
            <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-3">
              <ChevronRight className="w-5 h-5 text-muted-dark/50 -ml-0.5" />
            </div>
            <p className="text-sm font-medium text-muted-dark">No shifts scheduled</p>
            <p className="text-xs text-muted-dark/60 mt-1">
              {selectedDate && eventsByDate[selectedDate] === undefined
                ? "No shift on this day."
                : "Navigate to another month to see your schedule."}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border max-h-[560px] overflow-y-auto">
            {agendaGroups.map(({ dateStr, date, shifts }) => {
              const isToday = dateStr === todayStr;
              const isPastGroup = date < todayMidnight;

              return (
                <div key={dateStr} className="px-5 py-4">
                  {/* Date header */}
                  <div className="flex items-center gap-2 mb-3">
                    <div
                      className={`flex items-baseline gap-2 ${isPastGroup ? "opacity-50" : ""}`}
                    >
                      <span className="text-xs font-bold uppercase tracking-widest text-muted-dark">
                        {date.toLocaleDateString("en-US", { weekday: "short" })}
                      </span>
                      <span
                        className={`text-xl font-bold leading-none ${
                          isToday ? "text-primary-600" : "text-primary-800"
                        }`}
                      >
                        {date.getDate()}
                      </span>
                      <span className="text-xs text-muted-dark">
                        {date.toLocaleDateString("en-US", {
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                    {isToday && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary-600 text-white uppercase tracking-wide">
                        Today
                      </span>
                    )}
                    <div className="flex-1 h-px bg-border ml-1" />
                    {shifts.length > 1 && (
                      <span className="text-[10px] font-semibold text-muted-dark">
                        {shifts.length} shifts
                      </span>
                    )}
                  </div>

                  {/* Shift cards */}
                  <div className="space-y-2">
                    {shifts.map((event, si) => (
                      <ShiftCard key={si} event={event} now={now} />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default EmployeeCalendar;
