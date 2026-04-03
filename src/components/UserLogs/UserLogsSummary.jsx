import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  TrendingUp,
  CheckCircle2,
  DollarSign,
  Loader2,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { Popover, PopoverContent, PopoverTrigger } from '../../ui/Popover';
import { Calendar } from '../../ui/Calendar';
import useUserDailyLogs from '../../hooks/useUserDailyLogs';
import useEmployees from '../../hooks/useEmployees';

const STATUS_LABELS = {
  all: 'All',
  completed: 'Completed',
  started: 'In Progress',
  'not-started': 'Not Started',
};

const UserLogsSummary = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [selectedDate, setSelectedDate] = useState(new Date());

  const statusFilter = searchParams.get('status') || 'all';

  const { logs, loading: logsLoading } = useUserDailyLogs(selectedDate);
  const { employees, isLoading: employeesLoading } = useEmployees();

  const isLoading = logsLoading || employeesLoading;

  const isToday = selectedDate.toDateString() === new Date().toDateString();

  const logsByUserId = useMemo(() => {
    const map = {};
    for (const log of logs) {
      if (log.userId) map[log.userId] = log;
    }
    return map;
  }, [logs]);

  const allItems = useMemo(() => {
    const items = [];

    for (const log of logs) {
      const categoryEntries = log.logs ? Object.values(log.logs) : [];
      const completedCount = categoryEntries.filter(
        (e) =>
          e.answered !== undefined &&
          e.total !== undefined &&
          e.answered >= e.total,
      ).length;
      const totalCategories = log.totalCategories
        ? parseInt(log.totalCategories, 10)
        : null;
      const allCategoriesCompleted =
        totalCategories !== null &&
        totalCategories > 0 &&
        completedCount === totalCategories;
      const calculatedEarnings = categoryEntries.reduce((sum, e) => {
        const catFullyAnswered =
          e.answered !== undefined &&
          e.total !== undefined &&
          e.answered >= e.total;
        return sum + (catFullyAnswered || isToday ? e.amount || 0 : 0);
      }, 0);

      items.push({
        ...log,
        _completedCount: completedCount,
        _totalCategories: log.totalCategories || categoryEntries.length,
        paymentAmount:
          allCategoriesCompleted || isToday
            ? log.paymentAmount || calculatedEarnings
            : 0,
        status: allCategoriesCompleted ? 'completed' : 'started',
      });
    }

    if (isToday) {
      for (const emp of employees) {
        if (!logsByUserId[emp.uid]) {
          items.push({
            id: emp.uid,
            userId: emp.uid,
            userName: `${emp.firstname || ''} ${emp.lastname || ''}`.trim(),
            paymentAmount: 0,
            paymentRecorded: false,
            totalCategories: 0,
            logs: {},
            _completedCount: 0,
            _totalCategories: 0,
            status: 'not-started',
            _noLog: true,
          });
        }
      }
    }

    return items;
  }, [logs, employees, logsByUserId, isToday]);

  const filtered = useMemo(() => {
    if (!isToday) return allItems;
    if (statusFilter === 'all') return allItems;
    return allItems.filter((item) => item.status === statusFilter);
  }, [allItems, statusFilter, isToday]);

  const stats = useMemo(() => {
    const completed = allItems.filter((i) => i.status === 'completed');
    const totalEarnings = allItems
      .filter((i) => !i._noLog)
      .reduce((sum, i) => sum + (i.paymentAmount || 0), 0);
    const total = allItems.length;
    return { total, completed: completed.length, totalEarnings };
  }, [allItems]);

  const goToPreviousDay = () => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() - 1);
    setSelectedDate(d);
  };

  const goToNextDay = () => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + 1);
    setSelectedDate(d);
  };

  const formatDate = (date) =>
    date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });

  const setStatus = (s) => {
    if (s === 'all') {
      searchParams.delete('status');
    } else {
      searchParams.set('status', s);
    }
    setSearchParams(searchParams);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-xl sm:text-2xl lg:text-3xl font-semibold text-primary-700 tracking-tight mb-2">
          User Activity Logs
        </h1>
        <p className="text-xs sm:text-sm lg:text-base text-muted-dark">
          View employee inspection logs and earnings
        </p>
      </div>

      {/* Date Navigation */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                onClick={goToPreviousDay}
                className="w-9 h-9 p-0"
              >
                <ChevronLeft size={16} className="text-primary-700" />
              </Button>

              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="min-w-50 justify-start gap-2"
                  >
                    <CalendarDays size={15} className="text-primary-700" />
                    <span className="text-primary-700">
                      {selectedDate.toLocaleDateString('en-US', {
                        month: 'long',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={(date) => date && setSelectedDate(date)}
                    autoFocus
                  />
                </PopoverContent>
              </Popover>

              <Button
                variant="outline"
                onClick={goToNextDay}
                className="w-9 h-9 p-0"
              >
                <ChevronRight size={16} className="text-primary-700" />
              </Button>
            </div>

            {!isToday && (
              <Button onClick={() => setSelectedDate(new Date())}>
                Go to Today
              </Button>
            )}
          </div>

          <div className="mt-4">
            <h2 className="text-lg font-semibold text-primary-700">
              {formatDate(selectedDate)}
            </h2>
          </div>
        </CardContent>
      </Card>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-dark font-medium">
              Total Logs
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <TrendingUp size={20} className="text-primary-700" />
              <span className="text-2xl font-bold text-primary-700">
                {stats.total}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-primary-500 bg-primary-50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-primary-500 font-medium">
              Completed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <CheckCircle2 size={20} className="text-primary-500" />
              <span className="text-2xl font-bold text-primary-700">
                {stats.completed}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-primary-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-dark font-medium">
              Total Earnings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <DollarSign size={20} className="text-primary-500" />
              <span className="text-2xl font-bold text-primary-500">
                ${stats.totalEarnings.toFixed(2)}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Status Filter Tabs */}
      {isToday && (
        <div className="flex gap-2 flex-wrap">
          {Object.entries(STATUS_LABELS).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setStatus(key)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                statusFilter === key
                  ? 'bg-primary-700 text-white'
                  : 'bg-muted text-muted-dark hover:bg-primary-50 hover:text-primary-700'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {/* Logs List */}
      <Card>
        <CardHeader>
          <CardTitle className="text-primary-700">
            Employee Logs{filtered.length > 0 && ` (${filtered.length})`}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center gap-2 py-12 text-muted-dark text-sm">
              <Loader2 size={18} className="animate-spin" />
              Loading logs...
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12">
              <CalendarDays
                size={48}
                className="mx-auto mb-4 text-muted-dark opacity-30"
              />
              <p className="text-lg mb-2 text-primary-700">No logs found</p>
              <p className="text-sm text-muted-dark">
                No employees logged activity on this date
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((item) => (
                <div
                  key={item.id}
                  onClick={() => !item._noLog && navigate(`/logs/${item.id}`)}
                  className={`p-5 rounded-xl border-l-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 transition-all ${
                    item._noLog
                      ? 'bg-muted border-border cursor-default'
                      : item.status === 'completed'
                        ? 'bg-primary-50 border-primary-500 hover:shadow-md cursor-pointer'
                        : 'bg-muted border-primary-300 hover:shadow-md cursor-pointer'
                  }`}
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-bold text-base text-primary-700">
                        {item.userName || 'Unknown'}
                      </h3>
                      {item.status === 'completed' && (
                        <CheckCircle2
                          size={18}
                          className="text-primary-500"
                          strokeWidth={1.5}
                        />
                      )}
                    </div>

                    <div className="flex items-center gap-1 text-sm mt-1">
                      <DollarSign
                        size={14}
                        className="text-primary-500 shrink-0"
                      />
                      <span className="font-medium text-primary-500">
                        {item.status === 'completed'
                          ? `Earned $${(item.paymentAmount || 0).toFixed(2)} by completing all categories`
                          : `Earned $${(item.paymentAmount || 0).toFixed(2)} from ${item._completedCount} of ${item._totalCategories} categories`}
                      </span>
                    </div>
                  </div>

                  <div
                    className={`w-25 h-20 rounded-xl flex flex-col items-center justify-center text-white shrink-0 ${
                      item.status === 'completed'
                        ? 'bg-primary-700'
                        : 'bg-primary-300'
                    }`}
                  >
                    <p className="text-xl font-bold leading-tight">
                      ${(item.paymentAmount || 0).toFixed(2)}
                    </p>
                    <p className="text-xs opacity-80 mt-0.5">
                      {item._completedCount}/{item._totalCategories}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default UserLogsSummary;
