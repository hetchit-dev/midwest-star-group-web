import {
  Loader2,
  Clock,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  DollarSign,
  ChevronDown,
  ChevronUp,
  CalendarClock,
  Zap,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../../ui/Card";
import PageHeader from "../../ui/PageHeader";
import { useSelector } from "react-redux";
import { useEffect, useState } from "react";
import {
  collection,
  getDocs,
  query,
  where,
  getFirestore,
} from "firebase/firestore";
import { app } from "../../../firebase-config";
import EmployeePieChart from "../Employee/EmployeePieChart";
import { buildScheduleEvents } from "../Schedule/helper/buildScheduleEvents";

const db = getFirestore(app);

const SummaryCard = ({ title, icon: Icon, value, variant = "primary" }) => {
  const variants = {
    primary: "bg-primary-50 text-primary-700 border-primary-200",
    success: "bg-green-50 text-green-700 border-green-200",
    warning: "bg-yellow-50 text-yellow-700 border-yellow-200",
    muted: "bg-muted-light text-muted-dark border-border",
  };

  return (
    <Card className={`border ${variants[variant]}`}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium opacity-75">{title}</p>
            <p className="text-3xl font-bold mt-2">{value}</p>
          </div>
          <Icon className="w-8 h-8 opacity-50" />
        </div>
      </CardContent>
    </Card>
  );
};

const EmployeeDashboard = () => {
  const user = useSelector((state) => state.auth.user);

  const [stats, setStats] = useState({
    todaysLogs: 0,
    completedLogs: 0,
    balance: 0,
    upcomingShifts: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [yesterdayLog, setYesterdayLog] = useState(null);
  const [yesterdayCategoryLogs, setYesterdayCategoryLogs] = useState([]);
  const [isShiftOngoing, setIsShiftOngoing] = useState(false);
  const [currentShift, setCurrentShift] = useState(null);
  const [todayShift, setTodayShift] = useState(null);
  const [nextShift, setNextShift] = useState(null);
  const [isAccordionOpen, setIsAccordionOpen] = useState(true);
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setIsLoading(true);
        const today = new Date();
        const todayString = today.toLocaleDateString("en-CA");

        const dailySnapshot = await getDocs(
          query(
            collection(db, "user-daily-logs"),
            where("userId", "==", user.uid),
            where("date", "==", todayString),
          ),
        );

        if (!dailySnapshot.empty) {
          const todayLog = dailySnapshot.docs[0].data();
          const entries = Object.values(todayLog.logs || {});
          setStats((prev) => ({
            ...prev,
            todaysLogs: entries.length,
            completedLogs: entries.filter((l) => l.total > 0 && l.answered >= l.total).length,
          }));
        }

        const walletSnapshot = await getDocs(
          query(collection(db, "user-wallet"), where("userId", "==", user.uid)),
        );
        setStats((prev) => ({
          ...prev,
          balance: walletSnapshot.docs[0]?.data()?.amount ?? 0,
        }));

        const scheduleSnapshot = await getDocs(
          query(collection(db, "user-schedule"), where("employeeId", "==", user.uid)),
        );

        if (!scheduleSnapshot.empty) {
          const scheduleDoc = scheduleSnapshot.docs[0].data();

          const prevMonth = new Date(today);
          prevMonth.setMonth(prevMonth.getMonth() - 1);
          const nextMonth = new Date(today);
          nextMonth.setMonth(nextMonth.getMonth() + 1);

          const buildArgs = (date) => ({
            defaultShifts: scheduleDoc.defaultShifts || {},
            updatedShifts: scheduleDoc.updatedShifts || {},
            employee: user,
            currentDate: date,
          });

          const allEvents = [
            ...buildScheduleEvents(buildArgs(prevMonth)),
            ...buildScheduleEvents(buildArgs(today)),
            ...buildScheduleEvents(buildArgs(nextMonth)),
          ]
            .map((e) => ({ ...e, start: new Date(e.start), end: new Date(e.end) }))
            .sort((a, b) => a.start - b.start);

          const upcoming = allEvents.filter((e) => e.start > today);
          setStats((prev) => ({ ...prev, upcomingShifts: upcoming.length }));
          setNextShift(upcoming[0] ?? null);

          const todayStr = today.toLocaleDateString("en-CA");
          const yesterdayStr = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1)
            .toLocaleDateString("en-CA");

          const todaysEvents = allEvents.filter(
            (e) => e.start.toLocaleDateString("en-CA") === todayStr,
          );
          const overnightFromYesterday = allEvents.filter(
            (e) => e.start.toLocaleDateString("en-CA") === yesterdayStr && e.end > today,
          );

          let assignedToday = null;
          const customToday = todaysEvents.find(
            (e) => e.type === "custom" || e.type === "modified",
          );
          if (customToday) {
            assignedToday = customToday;
          } else if (todaysEvents.length > 0) {
            assignedToday = todaysEvents[0];
          } else if (overnightFromYesterday.length > 0) {
            assignedToday = overnightFromYesterday[0];
          }

          setTodayShift(assignedToday);
          setCurrentShift(
            assignedToday && assignedToday.start <= today && assignedToday.end > today
              ? assignedToday
              : null,
          );
          setIsShiftOngoing(!!assignedToday || !dailySnapshot.empty);
        } else if (!dailySnapshot.empty) {
          setIsShiftOngoing(true);
        }
      } catch (err) {
        console.error("Error fetching stats:", err);
      } finally {
        setIsLoading(false);
      }
    };

    if (user?.uid) fetchStats();
  }, [user?.uid]);

  // Tick every minute so the shift banner status stays accurate
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!user?.uid) return;

    const fetchYesterdayLog = async () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);

      const snapshot = await getDocs(
        query(
          collection(db, "user-daily-logs"),
          where("userId", "==", user.uid),
          where("date", "==", yesterday.toLocaleDateString("en-CA")),
        ),
      );

      if (snapshot.empty) return;

      const log = { id: snapshot.docs[0].id, ...snapshot.docs[0].data() };
      setYesterdayLog(log);

      if (log.logs) {
        setYesterdayCategoryLogs(
          Object.values(log.logs).map((entry) => ({
            ...entry,
            timestamp: log.timestamp,
            isPaid: !!log.paymentAmount && log.paymentRecorded,
          })),
        );
      }
    };

    fetchYesterdayLog();
  }, [user?.uid]);

  const completionRate =
    stats.todaysLogs === 0
      ? 0
      : Math.round((stats.completedLogs / stats.todaysLogs) * 100);

  const formatTime = (date) =>
    date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

  const formatDate = (date) =>
    date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <PageHeader title="Dashboard" subtitle={`Welcome, ${user?.firstName}!`} />
        <div className="flex items-center justify-center gap-2 py-20 text-muted-dark">
          <Loader2 className="w-5 h-5 animate-spin" />
          Loading dashboard…
        </div>
      </div>
    );
  }

  const isShiftActive = !!todayShift && todayShift.start <= now && todayShift.end > now;
  const isShiftUpcoming = !!todayShift && todayShift.start > now;
  const shiftName = todayShift?.shift?.name || todayShift?.title || "Shift";

  return (
    <div className="min-h-screen bg-background">
      <PageHeader
        title="Dashboard"
        subtitle={`Welcome back, ${user?.firstName}! Here's your overview.`}
      />

      {todayShift ? (
        isShiftActive ? (
          <div className="mb-6 flex items-center gap-3 px-4 py-3 rounded-lg bg-primary-50 border border-primary-200">
            <Zap className="w-5 h-5 text-primary-600 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-primary-700">
                {shiftName} — currently ongoing
              </p>
              <p className="text-xs text-primary-600 mt-0.5">
                {formatTime(todayShift.start)} – {formatTime(todayShift.end)}
              </p>
            </div>
            <span className="shrink-0 text-xs font-medium px-2 py-1 rounded-full bg-primary-600 text-white">
              Live
            </span>
          </div>
        ) : isShiftUpcoming ? (
          <div className="mb-6 flex items-center gap-3 px-4 py-3 rounded-lg bg-blue-50 border border-blue-200">
            <CalendarClock className="w-5 h-5 text-blue-600 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-blue-700">
                Today's shift — {shiftName}
              </p>
              <p className="text-xs text-blue-600 mt-0.5">
                Starts at {formatTime(todayShift.start)} – {formatTime(todayShift.end)}
              </p>
            </div>
            <span className="shrink-0 text-xs font-medium px-2 py-1 rounded-full bg-blue-500 text-white">
              Upcoming
            </span>
          </div>
        ) : (
          <div className="mb-6 flex items-center gap-3 px-4 py-3 rounded-lg bg-gray-50 border border-gray-200">
            <Clock className="w-5 h-5 text-gray-500 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-700">
                Today's shift — {shiftName}
              </p>
              <p className="text-xs text-gray-500 mt-0.5">
                {formatTime(todayShift.start)} – {formatTime(todayShift.end)}
              </p>
            </div>
            <span className="shrink-0 text-xs font-medium px-2 py-1 rounded-full bg-gray-400 text-white">
              Ended
            </span>
          </div>
        )
      ) : nextShift ? (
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
      ) : null}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <SummaryCard title="Today's Categories" icon={Clock} value={stats.todaysLogs} variant="primary" />
        <SummaryCard title="Completed Today" icon={CheckCircle2} value={stats.completedLogs} variant="success" />
        <SummaryCard title="Wallet Balance" icon={DollarSign} value={`$${stats.balance.toFixed(2)}`} variant="primary" />
        <SummaryCard title="Upcoming Shifts" icon={TrendingUp} value={stats.upcomingShifts} variant="warning" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2">
          {isShiftOngoing ? (
            <EmployeePieChart currentShift={currentShift ?? todayShift} />
          ) : (
            <Card className="border border-border h-full">
              <CardContent className="flex flex-col items-center justify-center py-16 gap-3 text-center">
                <AlertCircle className="w-12 h-12 text-muted-dark opacity-30" />
                <p className="font-semibold text-muted-dark">No on-going shift right now</p>
                <p className="text-sm text-muted-dark/60">
                  {nextShift
                    ? `Your next shift starts ${formatDate(nextShift.start)} at ${formatTime(nextShift.start)}.`
                    : "You're all set for today!"}
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm">
                <CheckCircle2 className="w-4 h-4 text-green-600" />
                Today's Completion Rate
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="flex items-end justify-between mb-2">
                <span className="text-3xl font-bold">{completionRate}%</span>
                <span className="text-sm text-muted-dark">
                  {stats.completedLogs}/{stats.todaysLogs} categories
                </span>
              </div>
              <div className="w-full bg-white border border-border rounded-full h-2.5">
                <div
                  className="bg-green-500 h-2.5 rounded-full transition-all duration-500"
                  style={{ width: `${completionRate}%` }}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm">
                <DollarSign className="w-4 h-4 text-primary-600" />
                Wallet Balance
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-3xl font-bold">${stats.balance.toFixed(2)}</p>
              <p className="text-xs text-muted-dark mt-1">Available balance</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm">
                <Clock className="w-4 h-4 text-yellow-600" />
                Schedule
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              {nextShift ? (
                <>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-dark mb-1">
                    Next Shift
                  </p>
                  <p className="font-semibold text-primary-700">
                    {nextShift.shift?.name || nextShift.title || "Shift"}
                  </p>
                  <p className="text-sm text-muted-dark mt-1">{formatDate(nextShift.start)}</p>
                  <p className="text-sm text-muted-dark">
                    {formatTime(nextShift.start)} – {formatTime(nextShift.end)}
                  </p>
                </>
              ) : (
                <>
                  <p className="text-3xl font-bold">{stats.upcomingShifts}</p>
                  <p className="text-xs text-muted-dark mt-1">Upcoming shifts</p>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="mb-8">
        <button
          className="w-full flex items-center justify-between p-4 bg-surface border border-border rounded-t-lg text-left focus:outline-none"
          onClick={() => setIsAccordionOpen(!isAccordionOpen)}
        >
          <span className="text-primary-700 font-bold text-base">
            {yesterdayLog === null
              ? "Keep going to earn more today!"
              : yesterdayLog.paymentAmount
                ? "Well done yesterday!"
                : "You almost did it yesterday!"}
          </span>
          {isAccordionOpen ? (
            <ChevronUp className="w-5 h-5 text-primary-700 shrink-0" />
          ) : (
            <ChevronDown className="w-5 h-5 text-primary-700 shrink-0" />
          )}
        </button>

        {isAccordionOpen && (
          <div className="border border-t-0 border-border rounded-b-lg p-4 bg-background space-y-3 max-h-52 overflow-y-auto">
            {yesterdayLog !== null ? (
              <p className="text-sm text-muted-dark">
                {yesterdayLog.paymentRecorded && yesterdayLog.paymentAmount
                  ? `Great work! You earned $${yesterdayLog.paymentAmount} yesterday by completing all categories.`
                  : "You did not complete all categories yesterday. Keep going to earn more today!"}
              </p>
            ) : (
              <p className="text-sm text-muted-dark">
                No log found for yesterday. Let's make today productive!
              </p>
            )}

            {yesterdayCategoryLogs.length > 0 && (
              <div className="space-y-2 mt-2">
                {yesterdayCategoryLogs.map((log, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-3 border border-border rounded-lg bg-surface"
                  >
                    <div>
                      <p className="text-sm font-medium">
                        {log.category?.title || log.category?.name || "Category"}
                      </p>
                      <p className="text-xs text-muted-dark">
                        {log.answered || 0}/{log.total || 0} completed
                      </p>
                    </div>
                    {log.isPaid && (
                      <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                        Paid
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default EmployeeDashboard;
