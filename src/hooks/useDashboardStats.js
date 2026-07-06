import { useEffect, useMemo, useState } from 'react';
import useFirebase from './useFirebase';
import useEmployees from './useEmployees';
import { toDateKey } from '../utils/dateUtils';

const useDashboardStats = () => {
  const { collections, buildWhere, queryDataInCollection } = useFirebase();
  const { employees, isLoading: employeesLoading } = useEmployees();

  const [todayLogs, setTodayLogs] = useState([]);
  const [dailyLogIdByUser, setDailyLogIdByUser] = useState({});
  const [logsLoading, setLogsLoading] = useState(true);

  useEffect(() => {
    const fetchTodayLogs = async () => {
      setLogsLoading(true);
      try {
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        const todayEnd = new Date();
        todayEnd.setHours(23, 59, 59, 999);

        const todayDateString = toDateKey(todayStart);

        const [userLogsData, dailyLogsData] = await Promise.all([
          queryDataInCollection(
            collections.userLogs,
            buildWhere('createdAt', '>=', todayStart.getTime()),
            buildWhere('createdAt', '<=', todayEnd.getTime()),
          ),
          queryDataInCollection(
            collections.userDailyLogs,
            buildWhere('date', '==', todayDateString),
          ),
        ]);

        setTodayLogs(userLogsData || []);

        const map = {};
        for (const log of dailyLogsData || []) {
          if (log.userId) map[log.userId] = log.id;
        }
        setDailyLogIdByUser(map);
      } catch (err) {
        console.error('useDashboardStats: failed to fetch logs', err);
        setTodayLogs([]);
      } finally {
        setLogsLoading(false);
      }
    };

    fetchTodayLogs();
  }, []);

  // Group logs by userId
  const logsByUser = useMemo(() => {
    const map = {};
    for (const log of todayLogs) {
      if (!log.userId) continue;
      if (!map[log.userId]) map[log.userId] = [];
      map[log.userId].push(log);
    }
    return map;
  }, [todayLogs]);

  // Enrich each employee with today's inspection data
  const enrichedEmployees = useMemo(() => {
    return employees.map((emp) => {
      const uid = emp.uid;
      const userLogs = logsByUser[uid] || [];

      // totalCategories comes from the log doc (stored as string)
      const totalCategories =
        userLogs.length > 0
          ? parseInt(userLogs[0].totalCategories, 10) || 1
          : null;

      const completedCategories = userLogs.length;
      const inspectionProgress =
        totalCategories > 0
          ? Math.min(Math.round((completedCategories / totalCategories) * 100), 100)
          : 0;

      let inspectionStatus = 'not-started';
      if (totalCategories !== null && completedCategories >= totalCategories) {
        inspectionStatus = 'completed';
      } else if (completedCategories > 0) {
        inspectionStatus = 'started';
      }

      return {
        id: uid,
        name: `${emp.firstname || ''} ${emp.lastname || ''}`.trim(),
        inspectionStatus,
        inspectionProgress,
        logId: dailyLogIdByUser[uid] || null,
      };
    });
  }, [employees, logsByUser, dailyLogIdByUser]);

  const stats = useMemo(() => {
    const completed = enrichedEmployees.filter(
      (e) => e.inspectionStatus === 'completed',
    );
    const started = enrichedEmployees.filter(
      (e) => e.inspectionStatus === 'started',
    );
    const notStarted = enrichedEmployees.filter(
      (e) => e.inspectionStatus === 'not-started',
    );
    const total = enrichedEmployees.length;

    return {
      total,
      completed,
      started,
      notStarted,
      completedPct: total > 0 ? Math.round((completed.length / total) * 100) : 0,
      startedPct: total > 0 ? Math.round((started.length / total) * 100) : 0,
      notStartedPct: total > 0 ? Math.round((notStarted.length / total) * 100) : 0,
    };
  }, [enrichedEmployees]);

  return {
    stats,
    isLoading: employeesLoading || logsLoading,
  };
};

export default useDashboardStats;