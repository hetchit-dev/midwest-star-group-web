import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router";
import useFirebase from "../../hooks/useFirebase";
import { PieChart, Pie, ResponsiveContainer, Tooltip } from "recharts";
import { Button } from "../../ui/Button";

const COLORS = [
  "#357074",
  "#5f9699",
  "#607d8b",
  "#7aa6a9",
  "#9fc0bd",
  "#cfe7e5",
];

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const { name, value } = payload[0].payload;
  return (
    <div className="bg-surface border border-border rounded-md px-3 py-2 text-sm shadow-md">
      <span className="font-medium text-primary-700">{name}:</span>{" "}
      <span className="text-muted-dark">{value}</span>
    </div>
  );
};

export default function EmployeePieChart() {
  const user = useSelector((state) => state.auth.user);
  const navigate = useNavigate();
  const { collections, buildWhere, queries, queryDataInCollection } =
    useFirebase();
  const [categories, setCategories] = useState([]);
  const [dailyLog, setDailyLog] = useState(null);
  const [data, setData] = useState([]);
  const [percentComplete, setPercentComplete] = useState(0);

  useEffect(() => {
    const load = async () => {
      const cats = await queryDataInCollection(collections.categories);
      const categoriesList = cats || [];

      // fetch question counts per category so we can show slices even when unanswered
      const counts = {};
      await Promise.all(
        categoriesList.map(async (c) => {
          try {
            const qs = await queryDataInCollection(
              collections.questions,
              buildWhere("categoryId", queries.equalTo, c.id),
            );
            counts[c.id] = qs?.length || 0;
          } catch (e) {
            counts[c.id] = 0;
          }
        }),
      );

      setCategories(categoriesList);
      // attach counts to state via ref-like variable
      setQuestionCounts(counts);

      if (!user?.uid) return;

      const userDailyLogs = await queryDataInCollection(
        collections.userDailyLogs,
        buildWhere("userId", queries.equalTo, user.uid),
      );

      if (userDailyLogs?.length) {
        // pick latest by timestamp
        const latest = userDailyLogs.sort(
          (a, b) => b.timestamp - a.timestamp,
        )[0];
        setDailyLog(latest);
      } else {
        setDailyLog(null);
      }
    };

    load();
  }, [user?.uid]);

  // questionCounts: map of categoryId -> number
  const [questionCounts, setQuestionCounts] = useState({});

  useEffect(() => {
    if (!categories.length) {
      setData([]);
      setPercentComplete(0);
      return;
    }

    const logs = dailyLog?.logs || {};
    let completedCategories = 0;

    const chartData = categories
      .map((c, idx) => {
        const matched = Object.values(logs).filter(
          (l) => l.category?.id === c.id,
        );
        // total number of questions for this category (fallback to counted questions)
        const total =
          questionCounts[c.id] || (matched.length ? matched[0].total || 0 : 0);
        const answered = matched.length ? matched[0].answered || 0 : 0;
        if (total > 0 && answered >= total) completedCategories += 1;
        return {
          name: c.title || c.name || `Category ${idx + 1}`,
          value: answered, // show answered count as slice size
          total,
          categoryId: c.id,
          fill: COLORS[idx % COLORS.length],
        };
      })
      .filter((d) => d.total > 0);

    const categoriesWithTasks = chartData.length;
    setData(chartData);
    setPercentComplete(
      categoriesWithTasks
        ? Math.round((completedCategories / categoriesWithTasks) * 100)
        : 0,
    );
  }, [categories, dailyLog, questionCounts]);

  const handleSliceClick = (entry) => {
    if (!dailyLog) return;
    const { categoryId } = entry;
    const shift = dailyLog.shift || {};
    const params = new URLSearchParams();
    if (shift.date) params.set("shiftDate", shift.date);
    if (shift.start) params.set("shiftStartTime", shift.start);
    if (categoryId) params.set("categoryId", categoryId);
    navigate(`/fill-logs?${params.toString()}`);
  };

  const openFillFlow = () => {
    if (!dailyLog) return;
    const shift = dailyLog.shift || {};
    const params = new URLSearchParams();
    if (shift.date) params.set("shiftDate", shift.date);
    if (shift.start) params.set("shiftStartTime", shift.start);
    navigate(`/fill-logs?${params.toString()}`);
  };

  return (
    <div className="bg-surface border border-border rounded-lg p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-primary-700">
          Shift Progress
        </h3>
        <div className="text-sm text-muted-dark">
          {dailyLog ? (
            <>
              {dailyLog.shift?.name || ""}
              {dailyLog.shift?.start && (
                <span className="ml-2">{`${dailyLog.shift.start} ${dailyLog.shift.end ? "- " + dailyLog.shift.end : ""}`}</span>
              )}
            </>
          ) : (
            "No recent shift"
          )}
        </div>
      </div>

      {data.length === 0 ? (
        <div className="flex items-center justify-center h-40 text-muted-dark text-sm">
          No progress data for current shift
        </div>
      ) : (
        <div style={{ height: 250 }} className="flex items-center">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                onClick={(e) => handleSliceClick(e.payload)}
              />
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="text-center mt-3">
        <div className="text-sm text-muted-dark">Completed</div>
        <div className="text-2xl font-bold">{percentComplete}%</div>
      </div>

      <div className="flex justify-center mt-4">
        <Button onClick={openFillFlow} disabled={!dailyLog}>
          Complete Tasks
        </Button>
      </div>

      {data.length > 0 && (
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
          {data.map((d) => (
            <div
              key={d.categoryId}
              className="flex items-center justify-between p-2 rounded border bg-surface"
            >
              <div className="flex items-center gap-3">
                <div
                  style={{
                    width: 12,
                    height: 12,
                    background: d.fill,
                    borderRadius: 6,
                  }}
                />
                <div className="text-sm font-medium">{d.name}</div>
              </div>
              <div className="text-xs text-muted-dark">
                {d.value}/{d.total}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
