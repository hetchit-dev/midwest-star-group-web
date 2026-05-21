import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Loader2,
  CheckCircle2,
  Clock,
  AlertCircle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../../ui/Card";
import { Button } from "../../ui/Button";
import { Popover, PopoverContent, PopoverTrigger } from "../../ui/Popover";
import { Calendar } from "../../ui/Calendar";
import PageHeader from "../../ui/PageHeader";
import { useSelector } from "react-redux";
import {
  collection,
  getDocs,
  query,
  where,
  getFirestore,
} from "firebase/firestore";
import { app } from "../../../firebase-config";

const db = getFirestore(app);

const EmployeeLogs = () => {
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      if (!user?.uid) return;

      try {
        setLoading(true);
        const startDate = new Date(selectedDate);
        startDate.setHours(0, 0, 0, 0);
        const endDate = new Date(selectedDate);
        endDate.setHours(23, 59, 59, 999);

        const logsQuery = query(
          collection(db, "userLogs"),
          where("userId", "==", user.uid),
          where("createdAt", ">=", startDate),
          where("createdAt", "<=", endDate),
        );

        const snapshot = await getDocs(logsQuery);
        const logsData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setLogs(logsData);
      } catch (error) {
        console.error("Error fetching logs:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchLogs();
  }, [selectedDate, user?.uid]);

  const getStatusIcon = (status) => {
    switch (status) {
      case "completed":
        return <CheckCircle2 className="w-5 h-5 text-green-600" />;
      case "started":
        return <Clock className="w-5 h-5 text-yellow-600" />;
      default:
        return <AlertCircle className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "completed":
        return "bg-green-50 border-green-200";
      case "started":
        return "bg-yellow-50 border-yellow-200";
      default:
        return "bg-gray-50 border-gray-200";
    }
  };

  const isToday = selectedDate.toDateString() === new Date().toDateString();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <PageHeader
        title="My Logs"
        subtitle="View your daily task logs and progress"
      />

      {/* Date Picker */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Button
                onClick={() => {
                  const newDate = new Date(selectedDate);
                  newDate.setDate(newDate.getDate() - 1);
                  setSelectedDate(newDate);
                }}
                variant="outline"
                size="sm"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>

              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="gap-2 min-w-max">
                    <CalendarDays className="w-4 h-4" />
                    {selectedDate.toLocaleDateString("en-US", {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={(date) => date && setSelectedDate(date)}
                  />
                </PopoverContent>
              </Popover>

              <Button
                onClick={() => {
                  const newDate = new Date(selectedDate);
                  newDate.setDate(newDate.getDate() + 1);
                  setSelectedDate(newDate);
                }}
                variant="outline"
                size="sm"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>

            {isToday && (
              <span className="text-xs text-green-600 font-medium bg-green-50 px-3 py-1 rounded-full">
                Today
              </span>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Logs List */}
      {loading ? (
        <div className="flex items-center justify-center gap-2 py-20 text-muted-dark">
          <Loader2 className="w-5 h-5 animate-spin" />
          Loading logs...
        </div>
      ) : logs.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Clock className="w-12 h-12 text-muted opacity-30 mx-auto mb-4" />
            <p className="text-muted-dark font-medium">No logs for this date</p>
            <p className="text-sm text-muted-dark/60 mt-2">
              Your task logs will appear here when you log activities.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {logs.map((log) => (
            <Card
              key={log.id}
              className={`border cursor-pointer hover:shadow-md transition-shadow ${getStatusColor(
                log.status,
              )}`}
              onClick={() => navigate(`/logs/${log.id}`)}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="pt-1">{getStatusIcon(log.status)}</div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-primary-700 truncate">
                        {log.title || "Task Log"}
                      </p>
                      {log.description && (
                        <p className="text-sm text-muted-dark mt-1 line-clamp-2">
                          {log.description}
                        </p>
                      )}
                      <div className="flex gap-4 mt-2 text-xs text-muted-dark">
                        {log.startTime && <span>Started: {log.startTime}</span>}
                        {log.endTime && <span>Ended: {log.endTime}</span>}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-white border border-current">
                      {log.status === "completed"
                        ? "Completed"
                        : log.status === "started"
                          ? "In Progress"
                          : "Not Started"}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default EmployeeLogs;
