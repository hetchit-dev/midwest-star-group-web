import {
  Loader2,
  Clock,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  DollarSign,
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

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setIsLoading(true);

        // Get today's logs
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const logsQuery = query(
          collection(db, "userLogs"),
          where("userId", "==", user?.uid),
          where("createdAt", ">=", today),
          where("createdAt", "<", tomorrow),
        );

        const logsSnapshot = await getDocs(logsQuery);
        const completedCount = logsSnapshot.docs.filter(
          (doc) => doc.data().status === "completed",
        ).length;

        setStats((prev) => ({
          ...prev,
          todaysLogs: logsSnapshot.size,
          completedLogs: completedCount,
        }));
      } catch (error) {
        console.error("Error fetching stats:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (user?.uid) {
      fetchStats();
    }
  }, [user?.uid]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <PageHeader
          title="Dashboard"
          subtitle={`Welcome, ${user?.firstName}!`}
        />
        <div className="flex items-center justify-center gap-2 py-20 text-muted-dark">
          <Loader2 className="w-5 h-5 animate-spin" />
          Loading dashboard...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <PageHeader
        title="Dashboard"
        subtitle={`Welcome back, ${user?.firstName}! Here's your overview.`}
      />

      <div className="mb-8">
        <EmployeePieChart />
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <SummaryCard
          title="Today's Tasks"
          icon={Clock}
          value={stats.todaysLogs}
          variant="primary"
        />
        <SummaryCard
          title="Completed Today"
          icon={CheckCircle2}
          value={stats.completedLogs}
          variant="success"
        />
        <SummaryCard
          title="Current Balance"
          icon={DollarSign}
          value={`$${stats.balance.toFixed(2)}`}
          variant="primary"
        />
        <SummaryCard
          title="Upcoming Shifts"
          icon={TrendingUp}
          value={stats.upcomingShifts}
          variant="warning"
        />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-green-600" />
              Quick Stats
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-muted-dark">Completion Rate Today</span>
                <span className="font-semibold">
                  {stats.todaysLogs === 0
                    ? "0%"
                    : Math.round(
                        (stats.completedLogs / stats.todaysLogs) * 100,
                      ) + "%"}
                </span>
              </div>
              <div className="w-full bg-border rounded-full h-2">
                <div
                  className="bg-green-500 h-2 rounded-full transition-all"
                  style={{
                    width:
                      stats.todaysLogs === 0
                        ? "0%"
                        : (stats.completedLogs / stats.todaysLogs) * 100 + "%",
                  }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-primary-600" />
              Balance Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <p className="text-sm text-muted-dark">Available Balance</p>
              <p className="text-2xl font-bold">${stats.balance.toFixed(2)}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-yellow-600" />
              Schedule Info
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <p className="text-sm text-muted-dark">Upcoming Shifts</p>
              <p className="text-2xl font-bold">{stats.upcomingShifts}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8">
        <EmployeePieChart />
      </div>
    </div>
  );
};

export default EmployeeDashboard;
