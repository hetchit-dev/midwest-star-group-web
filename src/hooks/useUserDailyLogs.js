import { useState, useEffect } from 'react';
import useFirebase from './useFirebase';
import { toDateKey } from '../utils/dateUtils';

const useUserDailyLogs = (date) => {
  const { collections, buildWhere, queryDataInCollection } = useFirebase();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const dateKey = date ? new Date(date).toDateString() : null;

  useEffect(() => {
    if (!dateKey) return;

    const fetchLogs = async () => {
      setLoading(true);
      try {
        const dateString = toDateKey(new Date(dateKey));

        const data = await queryDataInCollection(
          collections.userDailyLogs,
          buildWhere('date', '==', dateString),
        );
        setLogs(data || []);
      } catch (err) {
        console.error('useUserDailyLogs:', err);
        setLogs([]);
      } finally {
        setLoading(false);
      }
    };

    fetchLogs();
  }, [dateKey]);

  return { logs, loading };
};

export default useUserDailyLogs;