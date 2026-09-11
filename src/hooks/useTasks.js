import { useEffect, useState } from 'react';
import useFirebase from './useFirebase';

export const TASK_STATUS = {
  available: 'available',
  completed: 'completed',
};

/**
 * A task written before statuses existed has no `status` field, so a missing
 * one reads as "available" rather than leaving the task in limbo.
 */
export const normalizeTask = (task) => ({
  ...task,
  status: task.status === TASK_STATUS.completed
    ? TASK_STATUS.completed
    : TASK_STATUS.available,
  labels: Array.isArray(task.labels) ? task.labels : [],
});

/**
 * Access to the `tasks` collection. Every user sees the same task list; an
 * employee can complete a task, which stamps it with who completed it and
 * when. Create/update/delete stays with the Tasks admin screen.
 */
const useTasks = () => {
  const {
    collections,
    getAllDataFromCollection,
    addDataInCollection,
    updateDataInCollection,
  } = useFirebase();

  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchTasks = async () => {
    setIsLoading(true);

    try {
      const data = await getAllDataFromCollection(collections.tasks);
      const sorted = data
        .map(normalizeTask)
        .sort((a, b) => (a.title || '').localeCompare(b.title || ''));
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

  /** Marks a task completed and records the employee who completed it. */
  const completeTask = async (taskId, user) => {
    if (!taskId || !user?.uid) return false;

    const completion = {
      status: TASK_STATUS.completed,
      completedBy: {
        uid: user.uid,
        firstName: user.firstName ?? '',
        lastName: user.lastName ?? '',
        email: user.email ?? '',
      },
      completedAt: new Date().toISOString(),
    };

    const success = await updateDataInCollection(collections.tasks, taskId, {
      ...completion,
    });

    if (success) {
      setTasks((prev) =>
        prev.map((task) =>
          task.id === taskId ? { ...task, ...completion } : task,
        ),
      );
    }

    return success;
  };

  /**
   * Makes a completed task available again by creating a *new* task with the
   * same details. The completed one is left exactly as it is, so the record of
   * who completed it and when survives as history.
   */
  const recreateTask = async (task) => {
    if (!task) return false;

    const copy = {
      title: task.title ?? '',
      description: task.description ?? '',
      labels: Array.isArray(task.labels) ? task.labels : [],
      status: TASK_STATUS.available,
      completedBy: null,
      completedAt: null,
    };

    const id = await addDataInCollection(collections.tasks, { ...copy });

    if (id) {
      setTasks((prev) =>
        [...prev, normalizeTask({ ...copy, id })].sort((a, b) =>
          (a.title || '').localeCompare(b.title || ''),
        ),
      );
    }

    return id;
  };

  return {
    tasks,
    isLoading,
    fetchTasks,
    completeTask,
    recreateTask,
  };
};

export default useTasks;
