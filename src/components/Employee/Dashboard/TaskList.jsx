import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { ListTodo, Loader2, CheckCircle2, Check } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../ui/Card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../../../ui/Tabs';
import TaskLabelFilter from '../../Tasks/TaskLabelFilter';
import { CompleteTaskDialog } from '../../Tasks/CompleteTaskDialog';
import {
  collectTaskLabels,
  filterTasksByLabels,
  filterTasksByWeek,
  formatCompletedAt,
  formatCompletedBy,
} from '../../Tasks/taskFilters';
import useTasks, { TASK_STATUS } from '../../../hooks/useTasks';
import { getWeekStartKey } from '../../../utils/dateUtils';

const TaskRow = ({ task, onComplete, busyId }) => {
  const isCompleted = task.status === TASK_STATUS.completed;

  return (
    <div className="rounded-lg border border-border p-3 bg-background">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p
            className={`text-sm font-semibold leading-snug ${
              isCompleted
                ? 'text-muted-dark line-through'
                : 'text-primary-700'
            }`}
          >
            {task.title}
          </p>

          {task.description ? (
            <p className="text-xs text-muted-dark mt-1 leading-relaxed">
              {task.description}
            </p>
          ) : null}
        </div>

        {!isCompleted && (
          <button
            type="button"
            onClick={() => onComplete(task)}
            disabled={busyId === task.id}
            title="Mark as completed"
            className="shrink-0 flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium border border-primary-200 text-primary-700 hover:bg-primary-50 disabled:opacity-50"
          >
            {busyId === task.id ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <Check className="w-3 h-3" />
            )}
            Done
          </button>
        )}
      </div>

      {task.labels?.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-2">
          {task.labels.map((label) => (
            <span
              key={label.id}
              className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-primary-50 text-primary-700 border border-primary-200"
            >
              {label.title}
            </span>
          ))}
        </div>
      )}

      {isCompleted && (
        <p className="text-[11px] text-muted-dark mt-2">
          Completed by {formatCompletedBy(task) || 'Unknown'}
          {formatCompletedAt(task) ? ` · ${formatCompletedAt(task)}` : ''}
        </p>
      )}
    </div>
  );
};

const EmptyNote = ({ message }) => (
  <div className="flex flex-col items-center justify-center py-10 gap-2 text-center">
    <ListTodo className="w-8 h-8 text-muted-dark opacity-30" />
    <p className="text-sm text-muted-dark">{message}</p>
  </div>
);

/**
 * The shared task list on the employee dashboard. Employees can complete a
 * task from here, which records them against it; the Tasks admin screen owns
 * creating, editing and deleting.
 */
const TaskList = () => {
  const user = useSelector((state) => state.auth.user);
  const { tasks, isLoading, completeTask } = useTasks();

  const [selectedLabelIds, setSelectedLabelIds] = useState([]);
  const [busyId, setBusyId] = useState(null);
  const [taskToComplete, setTaskToComplete] = useState(null);

  const labelOptions = useMemo(() => collectTaskLabels(tasks), [tasks]);

  // Drop a selection whose label no longer appears on any task.
  const activeLabelIds = useMemo(
    () => selectedLabelIds.filter((id) => labelOptions.some((l) => l.id === id)),
    [selectedLabelIds, labelOptions],
  );

  const available = useMemo(
    () =>
      filterTasksByLabels(
        tasks.filter((task) => task.status !== TASK_STATUS.completed),
        activeLabelIds,
      ),
    [tasks, activeLabelIds],
  );

  // Only what was finished this week — older completions stay out of the way.
  const completed = useMemo(() => {
    const thisWeek = filterTasksByWeek(
      tasks.filter((task) => task.status === TASK_STATUS.completed),
      getWeekStartKey(new Date()),
    );
    return filterTasksByLabels(thisWeek, activeLabelIds);
  }, [tasks, activeLabelIds]);

  const handleConfirmComplete = async () => {
    if (!taskToComplete) return;
    setBusyId(taskToComplete.id);
    await completeTask(taskToComplete.id, user);
    setBusyId(null);
    setTaskToComplete(null);
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm">
          <ListTodo className="w-4 h-4 text-primary-600" />
          Tasks
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        {isLoading ? (
          <div className="flex items-center justify-center gap-2 py-10 text-muted-dark">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span className="text-sm">Loading tasks…</span>
          </div>
        ) : tasks.length === 0 ? (
          <EmptyNote message="No tasks right now." />
        ) : (
          <Tabs defaultValue="available">
            <TabsList className="w-full">
              <TabsTrigger value="available" className="flex-1 px-2">
                Available
                <span className="text-xs opacity-70">({available.length})</span>
              </TabsTrigger>
              <TabsTrigger value="completed" className="flex-1 px-2">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Done
                <span className="text-xs opacity-70">({completed.length})</span>
              </TabsTrigger>
            </TabsList>

            {labelOptions.length > 0 && (
              <div className="mt-3">
                <TaskLabelFilter
                  labels={labelOptions}
                  selectedIds={activeLabelIds}
                  onChange={setSelectedLabelIds}
                  compact
                />
              </div>
            )}

            <TabsContent value="available">
              {available.length === 0 ? (
                <EmptyNote
                  message={
                    activeLabelIds.length > 0
                      ? 'No tasks match these labels.'
                      : 'Nothing left to do — nice work!'
                  }
                />
              ) : (
                <div className="space-y-3 max-h-80 overflow-y-auto">
                  {available.map((task) => (
                    <TaskRow
                      key={task.id}
                      task={task}
                      onComplete={setTaskToComplete}
                      busyId={busyId}
                    />
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="completed">
              {completed.length === 0 ? (
                <EmptyNote
                  message={
                    activeLabelIds.length > 0
                      ? 'No tasks completed this week match these labels.'
                      : 'No tasks completed this week.'
                  }
                />
              ) : (
                <div className="space-y-3 max-h-80 overflow-y-auto">
                  {completed.map((task) => (
                    <TaskRow key={task.id} task={task} busyId={busyId} />
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        )}
      </CardContent>

      <CompleteTaskDialog
        open={!!taskToComplete}
        onOpenChange={(next) => {
          if (!next) setTaskToComplete(null);
        }}
        task={taskToComplete}
        onConfirm={handleConfirmComplete}
        loading={busyId === taskToComplete?.id}
      />
    </Card>
  );
};

export default TaskList;
