import { useEffect, useState } from 'react';
import useFirebase from './useFirebase';

/**
 * Read-only access to the `tasks` collection, used by the employee dashboard
 * so every user sees the same task list. The Tasks admin screen owns the
 * create/update/delete side.
 */
const useTasks = () => {
  const { collections, getAllDataFromCollection } = useFirebase();

  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchTasks = async () => {
    setIsLoading(true);

    try {
      const data = await getAllDataFromCollection(collections.tasks);
      const sorted = [...data].sort((a, b) =>
        (a.title || '').localeCompare(b.title || ''),
      );
      setTasks(sorted);
    } catch (err) {
      console.error(err);
      setTasks([]);
    }

    setIsLoading(false);
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  return {
    tasks,
    isLoading,
    fetchTasks,
  };
};

export default useTasks;
