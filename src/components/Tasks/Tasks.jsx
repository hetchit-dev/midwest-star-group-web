import { useState, useEffect } from 'react';
import { Plus, Edit, ListTodo } from 'lucide-react';
import { colors } from '../../constants/colors';
import { AddTaskDialog } from './AddTaskDialog';
import { EditTaskDialog } from './EditTaskDialog';
import { DeleteTaskDialog } from './DeleteTaskDialog';
import useFirebase from '../../hooks/useFirebase';
import useShiftLabels from '../../hooks/useShiftLabels';
import PageHeader from '../../ui/PageHeader';

const Tasks = () => {
  const {
    collections,
    getAllDataFromCollection,
    addDataInCollection,
    updateDataInCollection,
    deleteDataFromCollection,
  } = useFirebase();

  const { shiftLabels, isLoading: labelsLoading } = useShiftLabels();

  const [tasks, setTasks] = useState([]);
  const [tasksLoading, setTasksLoading] = useState(true);
  const [mutationLoading, setMutationLoading] = useState(false);

  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  useEffect(() => {
    const load = async () => {
      setTasksLoading(true);
      const data = await getAllDataFromCollection(collections.tasks);
      setTasks(data);
      setTasksLoading(false);
    };
    load();
  }, []);

  const handleAdd = async (data) => {
    setMutationLoading(true);
    const id = await addDataInCollection(collections.tasks, data);
    if (id) {
      setTasks((prev) => [...prev, { ...data, id }]);
    }
    setMutationLoading(false);
    setAddOpen(false);
  };

  const handleUpdate = async (data) => {
    if (!selectedTask) return;
    setMutationLoading(true);
    const success = await updateDataInCollection(
      collections.tasks,
      selectedTask.id,
      data,
    );
    if (success) {
      setTasks((prev) =>
        prev.map((t) => (t.id === selectedTask.id ? { ...t, ...data } : t)),
      );
      setSelectedTask((prev) => ({ ...prev, ...data }));
    }
    setMutationLoading(false);
    setEditOpen(false);
  };

  const handleDelete = async () => {
    if (!selectedTask) return;
    setMutationLoading(true);
    const success = await deleteDataFromCollection(
      collections.tasks,
      selectedTask.id,
    );
    if (success) {
      setTasks((prev) => prev.filter((t) => t.id !== selectedTask.id));
      setSelectedTask(null);
    }
    setMutationLoading(false);
    setDeleteOpen(false);
    setEditOpen(false);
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
          onClick={() => setAddOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium text-white hover:opacity-90 self-start sm:self-auto"
          style={{ backgroundColor: colors.secondary }}
        >
          <Plus className="w-4 h-4" />
          Add Task
        </button>
      </div>

      {/* Content */}
      {tasksLoading ? (
        <div className="flex justify-center py-20">
          <div
            className="w-7 h-7 border-2 border-t-transparent rounded-full animate-spin"
            style={{ borderColor: colors.secondary }}
          />
        </div>
      ) : tasks.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center py-20 rounded-xl border"
          style={{ borderColor: colors.slateGrayLight, backgroundColor: colors.white }}
        >
          <div
            className="flex items-center justify-center w-16 h-16 rounded-full mb-4"
            style={{ backgroundColor: colors.tealBackground }}
          >
            <ListTodo className="w-8 h-8" style={{ color: colors.secondary }} />
          </div>
          <p className="text-lg font-medium mb-1" style={{ color: colors.primary }}>
            No tasks yet
          </p>
          <p className="text-sm mb-5" style={{ color: colors.slateGrayMedium }}>
            Add your first task to get started.
          </p>
          <button
            onClick={() => setAddOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-md text-sm text-white hover:opacity-90"
            style={{ backgroundColor: colors.secondary }}
          >
            <Plus className="w-4 h-4" />
            Add Task
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {tasks.map((task) => (
            <div
              key={task.id}
              className="rounded-xl border p-5 flex flex-col gap-3"
              style={{ borderColor: colors.slateGrayLight, backgroundColor: colors.white }}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="flex items-center justify-center w-10 h-10 rounded-lg shrink-0"
                    style={{ backgroundColor: colors.tealBackground }}
                  >
                    <ListTodo className="w-5 h-5" style={{ color: colors.secondary }} />
                  </div>
                  <p
                    className="font-semibold text-sm leading-snug"
                    style={{ color: colors.primary }}
                  >
                    {task.title}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setSelectedTask(task);
                    setEditOpen(true);
                  }}
                  className="p-1.5 rounded-md border hover:bg-gray-50 shrink-0"
                  style={{ borderColor: colors.slateGrayLight, color: colors.secondary }}
                >
                  <Edit className="w-4 h-4" />
                </button>
              </div>

              {task.description ? (
                <p className="text-xs leading-relaxed" style={{ color: colors.slateGrayMedium }}>
                  {task.description}
                </p>
              ) : null}

              {task.labels?.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {task.labels.map((label) => (
                    <span
                      key={label.id}
                      className="px-2 py-0.5 rounded-full text-[11px] font-medium"
                      style={{
                        backgroundColor: colors.tealBackground,
                        color: colors.secondary,
                      }}
                    >
                      {label.title}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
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
