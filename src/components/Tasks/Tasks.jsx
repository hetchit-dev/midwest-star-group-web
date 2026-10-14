import { useState, useMemo } from 'react';
import {
  Plus,
  Edit,
  ListTodo,
  CheckCircle2,
  RotateCcw,
  CalendarDays,
} from 'lucide-react';
import { colors } from '../../constants/colors';
import { AddTaskDialog } from './AddTaskDialog';
import { EditTaskDialog } from './EditTaskDialog';
import { DeleteTaskDialog } from './DeleteTaskDialog';
import TaskLabelFilter from './TaskLabelFilter';
import {
  MONTHS,
  collectCompletedYears,
  collectTaskLabels,
  filterTasksByLabels,
  filterTasksByPeriod,
  formatCompletedAt,
  formatCompletedBy,
} from './taskFilters';
import useFirebase from '../../hooks/useFirebase';
import useShiftLabels from '../../hooks/useShiftLabels';
import useTasks, { TASK_STATUS } from '../../hooks/useTasks';
import PageHeader from '../../ui/PageHeader';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../../ui/Tabs';
import TourLauncher from '../Tour/TourLauncher';
import { ADD_TASK_STEPS, DELETE_TASK_STEPS } from '../Tour/steps/taskSteps';


const renderLabels = (task) =>
  task.labels?.length > 0 ? (
    <div className="flex flex-wrap gap-1">
      {task.labels.map((label) => (
        <span
          key={label.id}
          className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-primary-50 text-primary-700 border border-primary-200 whitespace-nowrap"
        >
          {label.title}
        </span>
      ))}
    </div>
  ) : (
    <span className="text-xs text-muted-dark/60">—</span>
  );

const EmptyState = ({ message, onAdd }) => (
  <div
    className="flex flex-col items-center justify-center py-16 rounded-xl border"
    style={{ borderColor: colors.slateGrayLight, backgroundColor: colors.white }}
  >
    <div
      className="flex items-center justify-center w-16 h-16 rounded-full mb-4"
      style={{ backgroundColor: colors.tealBackground }}
    >
      <ListTodo className="w-8 h-8" style={{ color: colors.secondary }} />
    </div>
    <p className="text-lg font-medium mb-1" style={{ color: colors.primary }}>
      {message}
    </p>
    {onAdd && (
      <>
        <p className="text-sm mb-5" style={{ color: colors.slateGrayMedium }}>
          Add your first task to get started.
        </p>
        <button
          onClick={onAdd}
          className="flex items-center gap-2 px-4 py-2 rounded-md text-sm text-white hover:opacity-90"
          style={{ backgroundColor: colors.secondary }}
        >
          <Plus className="w-4 h-4" />
          Add Task
        </button>
      </>
    )}
  </div>
);

const TaskTable = ({ rows, showCompletion, onEdit, onRecreate, busy }) => (
  <div className="w-full overflow-x-auto rounded-xl border border-border bg-surface">
    <table className="w-full text-left border-collapse min-w-[640px]">
      <thead>
        <tr className="border-b border-border bg-primary-50/50">
          <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-primary-700">
            Task
          </th>
          <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-primary-700">
            Labels
          </th>
          {showCompletion ? (
            <>
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-primary-700">
                Completed by
              </th>
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-primary-700">
                Completed on
              </th>
            </>
          ) : (
            <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-primary-700">
              Status
            </th>
          )}
          <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-primary-700 text-right">
            Actions
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((task) => (
          <tr
            key={task.id}
            className="border-b border-border last:border-0 hover:bg-primary-50/30"
          >
            <td className="px-4 py-3 align-top">
              <p className="text-sm font-semibold text-primary-700 leading-snug">
                {task.title}
              </p>
              {task.description ? (
                <p className="text-xs text-muted-dark mt-0.5 leading-relaxed max-w-md">
                  {task.description}
                </p>
              ) : null}
            </td>
            <td className="px-4 py-3 align-top">{renderLabels(task)}</td>

            {showCompletion ? (
              <>
                <td className="px-4 py-3 align-top">
                  <p className="text-sm text-primary-700">
                    {formatCompletedBy(task) || '—'}
                  </p>
                  {task.completedBy?.email ? (
                    <p className="text-xs text-muted-dark">
                      {task.completedBy.email}
                    </p>
                  ) : null}
                </td>
                <td className="px-4 py-3 align-top text-sm text-muted-dark whitespace-nowrap">
                  {formatCompletedAt(task) || '—'}
                </td>
              </>
            ) : (
              <td className="px-4 py-3 align-top">
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-700 border border-amber-200">
                  Available
                </span>
              </td>
            )}

            <td className="px-4 py-3 align-top">
              <div className="flex items-center justify-end gap-2">
                {showCompletion ? (
                  // A completed task is a record and stays untouched — this
                  // adds a fresh copy for someone to pick up instead.
                  <button
                    onClick={() => onRecreate(task)}
                    disabled={busy}
                    title="Create a new available task with these details"
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs font-medium hover:bg-gray-50 disabled:opacity-50 whitespace-nowrap"
                    style={{
                      borderColor: colors.slateGrayLight,
                      color: colors.secondary,
                    }}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Make available again
                  </button>
                ) : (
                  <button
                    data-tour="task-edit-button"
                    onClick={() => onEdit(task)}
                    title="Edit task"
                    className="p-1.5 rounded-md border hover:bg-gray-50"
                    style={{
                      borderColor: colors.slateGrayLight,
                      color: colors.secondary,
                    }}
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                )}
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const SELECT_CLASS =
  'rounded-md border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-primary-700 outline-none focus:ring-2 focus:ring-primary-500';

const CompletedPeriodFilter = ({ month, year, years, onMonthChange, onYearChange }) => (
  <div className="flex flex-wrap items-center gap-2 mb-4">
    <span className="flex items-center gap-1.5 text-xs font-medium text-muted-dark mr-1">
      <CalendarDays className="w-3.5 h-3.5" />
      Completed in
    </span>

    <select
      value={month}
      onChange={(e) => onMonthChange(e.target.value)}
      className={SELECT_CLASS}
    >
      <option value="all">All months</option>
      {MONTHS.map((name, index) => (
        <option key={name} value={String(index)}>
          {name}
        </option>
      ))}
    </select>

    <select
      value={year}
      onChange={(e) => onYearChange(e.target.value)}
      className={SELECT_CLASS}
    >
      <option value="all">All years</option>
      {years.map((value) => (
        <option key={value} value={String(value)}>
          {value}
        </option>
      ))}
    </select>
  </div>
);

const Tasks = () => {
  const {
    collections,
    addDataInCollection,
    updateDataInCollection,
    deleteDataFromCollection,
  } = useFirebase();

  const { shiftLabels, isLoading: labelsLoading } = useShiftLabels();
  const { tasks, isLoading: tasksLoading, fetchTasks, recreateTask } =
    useTasks();

  const [mutationLoading, setMutationLoading] = useState(false);
  const [selectedLabelIds, setSelectedLabelIds] = useState([]);
  const [month, setMonth] = useState(() => String(new Date().getMonth()));
  const [year, setYear] = useState(() => String(new Date().getFullYear()));

  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  const labelOptions = useMemo(() => collectTaskLabels(tasks), [tasks]);

  // A label stops existing as soon as no task carries it any more, so a stale
  // selection is dropped here rather than being kept in state.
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

  const completedTasks = useMemo(
    () => tasks.filter((task) => task.status === TASK_STATUS.completed),
    [tasks],
  );

  const completedYears = useMemo(
    () => collectCompletedYears(completedTasks),
    [completedTasks],
  );

  const completed = useMemo(
    () =>
      filterTasksByPeriod(
        filterTasksByLabels(completedTasks, activeLabelIds),
        month,
        year,
      ),
    [completedTasks, activeLabelIds, month, year],
  );

  const handleAdd = async (data) => {
    setMutationLoading(true);
    // Every new task starts out available for an employee to pick up.
    const id = await addDataInCollection(collections.tasks, {
      ...data,
      status: TASK_STATUS.available,
      completedBy: null,
      completedAt: null,
    });
    if (id) await fetchTasks();
    setMutationLoading(false);
    setAddOpen(false);
  };

  const handleUpdate = async (data) => {
    // A completed task is a historical record — it is never edited.
    if (!selectedTask || selectedTask.status === TASK_STATUS.completed) return;
    setMutationLoading(true);
    // A partial update, so status and completion details are left untouched.
    const success = await updateDataInCollection(
      collections.tasks,
      selectedTask.id,
      { ...data },
    );
    if (success) {
      await fetchTasks();
      setSelectedTask((prev) => ({ ...prev, ...data }));
    }
    setMutationLoading(false);
    setEditOpen(false);
  };

  const handleDelete = async () => {
    if (!selectedTask || selectedTask.status === TASK_STATUS.completed) return;
    setMutationLoading(true);
    const success = await deleteDataFromCollection(
      collections.tasks,
      selectedTask.id,
    );
    if (success) {
      await fetchTasks();
      setSelectedTask(null);
    }
    setMutationLoading(false);
    setDeleteOpen(false);
    setEditOpen(false);
  };

  const handleEdit = (task) => {
    if (task.status === TASK_STATUS.completed) return;
    setSelectedTask(task);
    setEditOpen(true);
  };

  const handleRecreate = async (task) => {
    setMutationLoading(true);
    await recreateTask(task);
    setMutationLoading(false);
  };

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-6 lg:mb-8 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <PageHeader
          title="Tasks"
          subtitle="Manage the tasks shown on every employee dashboard"
        />
        <button
          data-tour="tasks-add-button"
          onClick={() => setAddOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium text-white hover:opacity-90 self-start sm:self-auto"
          style={{ backgroundColor: colors.secondary }}
        >
          <Plus className="w-4 h-4" />
          Add Task
        </button>
      </div>

      <TourLauncher
        className="mb-6"
        tours={[
          { id: 'add-task', label: 'Help me add a task', steps: ADD_TASK_STEPS },
          { id: 'delete-task', label: 'Help me delete a task', steps: DELETE_TASK_STEPS },
        ]}
      />

      {tasksLoading ? (
        <div className="flex justify-center py-20">
          <div
            className="w-7 h-7 border-2 border-t-transparent rounded-full animate-spin"
            style={{ borderColor: colors.secondary }}
          />
        </div>
      ) : tasks.length === 0 ? (
        <EmptyState message="No tasks yet" onAdd={() => setAddOpen(true)} />
      ) : (
        <Tabs defaultValue="available">
          <TabsList>
            <TabsTrigger value="available">
              <ListTodo className="w-4 h-4" />
              Available
              <span className="text-xs opacity-70">({available.length})</span>
            </TabsTrigger>
            <TabsTrigger value="completed">
              <CheckCircle2 className="w-4 h-4" />
              Completed
              <span className="text-xs opacity-70">({completed.length})</span>
            </TabsTrigger>
          </TabsList>

          <div className="mt-4">
            <TaskLabelFilter
              labels={labelOptions}
              selectedIds={activeLabelIds}
              onChange={setSelectedLabelIds}
            />
          </div>

          <TabsContent value="available">
            {available.length === 0 ? (
              <EmptyState
                message={
                  activeLabelIds.length > 0
                    ? 'No available tasks match these labels'
                    : 'No available tasks'
                }
              />
            ) : (
              <TaskTable
                rows={available}
                showCompletion={false}
                onEdit={handleEdit}
                busy={mutationLoading}
              />
            )}
          </TabsContent>

          <TabsContent value="completed">
            <CompletedPeriodFilter
              month={month}
              year={year}
              years={completedYears}
              onMonthChange={setMonth}
              onYearChange={setYear}
            />

            {completed.length === 0 ? (
              <EmptyState
                message={
                  completedTasks.length === 0
                    ? 'No completed tasks yet'
                    : 'No completed tasks match these filters'
                }
              />
            ) : (
              <TaskTable
                rows={completed}
                showCompletion
                onEdit={handleEdit}
                onRecreate={handleRecreate}
                busy={mutationLoading}
              />
            )}
          </TabsContent>
        </Tabs>
      )}

      {/* Dialogs */}
      <AddTaskDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        onSave={handleAdd}
        loading={mutationLoading}
        shiftLabels={shiftLabels}
        labelsLoading={labelsLoading}
      />
      {selectedTask && (
        <>
          <EditTaskDialog
            open={editOpen}
            onOpenChange={setEditOpen}
            task={selectedTask}
            onSave={handleUpdate}
            onDelete={() => {
              setEditOpen(false);
              setDeleteOpen(true);
            }}
            loading={mutationLoading}
            shiftLabels={shiftLabels}
            labelsLoading={labelsLoading}
          />
          <DeleteTaskDialog
            open={deleteOpen}
            onOpenChange={setDeleteOpen}
            task={selectedTask}
            onConfirm={handleDelete}
            loading={mutationLoading}
          />
        </>
      )}
    </div>
  );
};

export default Tasks;
