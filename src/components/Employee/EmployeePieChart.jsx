import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router";
import useFirebase from "../../hooks/useFirebase";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { Button } from "../../ui/Button";
import { Clock } from "lucide-react";

const COLORS = [
  "#357074",
  "#5f9699",
  "#607d8b",
  "#7aa6a9",
  "#9fc0bd",
  "#cfe7e5",
];

const EMPTY_COLOR = "#e5e7eb";

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const { name, value, total } = payload[0].payload;
  return (
    <div className="bg-surface border border-border rounded-md px-3 py-2 text-sm shadow-md">
      <span className="font-medium text-primary-700">{name}:</span>{" "}
      <span className="text-muted-dark">
        {value}/{total}
      </span>
    </div>
  );
};

// currentShift — the schedule event object from the dashboard (for header display
// when no daily log exists yet)
export default function EmployeePieChart({ currentShift = null }) {
  const user = useSelector((state) => state.auth.user);
  const navigate = useNavigate();
  const { collections, buildWhere, queries, queryDataInCollection } =
    useFirebase();

  const [dailyLog, setDailyLog] = useState(null);
  const [data, setData] = useState([]);
  const [percentComplete, setPercentComplete] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      // 1. Fetch categories
      const cats = await queryDataInCollection(collections.categories);
      const categoriesList = cats || [];

      // 2. Fetch question counts per category
      const counts = {};
      await Promise.all(
        categoriesList.map(async (c) => {
          try {
            const qs = await queryDataInCollection(
              collections.questions,
              buildWhere("categoryId", queries.equalTo, c.id),
            );
            counts[c.id] = qs?.length || 0;
          } catch {
            counts[c.id] = 0;
          }
        }),
      );

      // 3. Fetch TODAY's daily log only (not the latest ever)
      let todayLog = null;
      if (user?.uid) {
        const todayString = new Date().toLocaleDateString("en-CA");
        const todayLogs = await queryDataInCollection(
          collections.userDailyLogs,
          buildWhere("userId", queries.equalTo, user.uid),
          buildWhere("date", queries.equalTo, todayString),
        );
        todayLog = todayLogs?.length ? todayLogs[0] : null;
      }

      // 4. Compute chart data — all in one shot, no stale state
      const logs = todayLog?.logs || {};
      let completedCategories = 0;

      const chartData = categoriesList
        .map((c, idx) => {
          const matched = Object.values(logs).filter(
            (l) => l.category?.id === c.id,
          );
          const total =
            counts[c.id] || (matched.length ? matched[0].total || 0 : 0);
          const answered = matched.length ? matched[0].answered || 0 : 0;
          if (total > 0 && answered >= total) completedCategories += 1;
          return {
            name: c.title || c.name || `Category ${idx + 1}`,
            value: answered,
            total,
            categoryId: c.id,
            fill: COLORS[idx % COLORS.length],
          };
        })
        .filter((d) => d.total > 0);

      const categoriesWithTasks = chartData.length;
      const pct = categoriesWithTasks
        ? Math.round((completedCategories / categoriesWithTasks) * 100)
        : 0;

      if (!cancelled) {
        setDailyLog(todayLog);
        setData(chartData);
        setPercentComplete(pct);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [user?.uid]);

  const buildShiftParams = (shiftObj, dateStr) => {
    const params = new URLSearchParams();
    if (dateStr) params.set("shiftDate", dateStr);
    if (shiftObj?.start) params.set("shiftStartTime", shiftObj.start);
    if (shiftObj?.end)   params.set("shiftEndTime",   shiftObj.end);
    if (shiftObj?.name)  params.set("shiftName",      shiftObj.name);
    if (shiftObj?.duration != null) params.set("shiftDuration", String(shiftObj.duration));
    return params;
  };

  const handleSliceClick = (entry) => {
    if (!dailyLog) return;
    const { categoryId } = entry;
    const shift = dailyLog.shift || {};
    const params = buildShiftParams(shift, shift.date);
    if (categoryId) params.set("categoryId", categoryId);
    navigate(`/fill-logs?${params.toString()}`);
  };

  const openFillFlow = () => {
    let params;
    if (dailyLog) {
      const shift = dailyLog.shift || {};
      params = buildShiftParams(shift, shift.date);
    } else if (currentShift) {
      const dateStr = currentShift.start.toLocaleDateString("en-CA");
      params = buildShiftParams(currentShift.shift, dateStr);
    } else {
      return;
    }
    navigate(`/fill-logs?${params.toString()}`);
  };

  const hasProgress = data.some((d) => d.value > 0);
  const hasCategories = data.length > 0;

  // Pie data: use real slices when there's progress, otherwise a single gray ring
  const pieData = hasProgress
    ? data
    : hasCategories
      ? [{ name: "No progress yet", value: 1, total: 0, fill: EMPTY_COLOR }]
      : [];

  // Shift header — prefer daily log's shift info, fall back to schedule event
  const shiftName =
    dailyLog?.shift?.name ||
    currentShift?.shift?.name ||
    currentShift?.title ||
    "";
  const shiftStart =
    dailyLog?.shift?.start ||
    currentShift?.shift?.start ||
    (currentShift?.start
      ? currentShift.start.toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
        })
      : "");
  const shiftEnd =
    dailyLog?.shift?.end ||
    currentShift?.shift?.end ||
    (currentShift?.end
      ? currentShift.end.toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
        })
      : "");

  // currentShift.start is a Date object set by EmployeeDashboard
  const shiftNotStarted = currentShift && currentShift.start > new Date();

  if (shiftNotStarted) {
    const startTime = currentShift.start.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
    const endTime = currentShift.end.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
    const name = currentShift.shift?.name || currentShift.title || "Your shift";

    return (
      <div className="bg-surface border border-border rounded-lg p-6 shadow-sm flex flex-col items-center justify-center text-center gap-4 min-h-[280px]">
        <div className="w-16 h-16 rounded-full bg-primary-50 border-2 border-primary-200 flex items-center justify-center">
          <Clock className="w-7 h-7 text-primary-500" />
        </div>
        <div>
          <p className="text-base font-semibold text-primary-700">
            Shift hasn't started yet
          </p>
          <p className="text-sm text-muted-dark mt-1">
            <span className="font-medium text-primary-600">{name}</span> begins at{" "}
            <span className="font-medium text-primary-600">{startTime}</span>
            {endTime ? ` – ${endTime}` : ""}
          </p>
          <p className="text-xs text-muted-dark mt-2">
            You'll be able to complete tasks once your shift starts.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-surface border border-border rounded-lg p-6 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-primary-700">
          Shift Progress
        </h3>
        <div className="text-sm text-muted-dark text-right">
          {shiftName && (
            <span className="font-medium block">{shiftName}</span>
          )}
          {shiftStart && (
            <span>
              {shiftStart}
              {shiftEnd ? ` – ${shiftEnd}` : ""}
            </span>
          )}
          {!shiftName && !shiftStart && (
            <span className="italic">Shift in progress</span>
          )}
        </div>
      </div>

      {/* Chart */}
      {pieData.length > 0 ? (
        <div style={{ height: 220 }} className="flex items-center">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                onClick={
                  hasProgress ? (e) => handleSliceClick(e.payload) : undefined
                }
                stroke="none"
              >
                {pieData.map((entry, idx) => (
                  <Cell key={idx} fill={entry.fill} />
                ))}
              </Pie>
              {hasProgress && <Tooltip content={<CustomTooltip />} />}
            </PieChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="flex items-center justify-center h-56 text-muted-dark text-sm">
          No tasks configured for this shift
        </div>
      )}

      {/* Completion % */}
      <div className="text-center mt-2">
        <div className="text-3xl font-bold text-primary-700">
          {percentComplete}%
        </div>
        <div className="text-sm text-muted-dark mt-0.5">
          {hasProgress ? "Completed" : "No progress yet — keep going!"}
        </div>
      </div>

      {/* CTA */}
      <div className="flex justify-center mt-4">
        <Button
          onClick={openFillFlow}
          disabled={(!dailyLog && !currentShift) || percentComplete === 100}
          variant={percentComplete === 100 ? "outline" : "default"}
        >
          {percentComplete === 100 ? "All Tasks Completed" : "Complete Tasks"}
        </Button>
      </div>

      {/* Category legend */}
      {hasCategories && (
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2">
          {data.map((d) => {
            const done = d.value >= d.total && d.total > 0;
            return (
              <div
                key={d.categoryId}
                className={`flex items-center justify-between p-2 rounded border bg-surface ${done ? "border-green-200 bg-green-50" : ""}`}
              >
                <div className="flex items-center gap-3">
                  <div
                    style={{
                      width: 12,
                      height: 12,
                      background: done ? "#22c55e" : d.fill,
                      borderRadius: 6,
                      flexShrink: 0,
                    }}
                  />
                  <div className="text-sm font-medium">{d.name}</div>
                </div>
                <div className="text-xs text-muted-dark font-medium">
                  {d.value}/{d.total}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
