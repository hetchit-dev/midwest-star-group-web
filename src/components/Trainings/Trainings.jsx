import { useState, useEffect } from 'react';
import { Plus, Edit, BookOpen } from 'lucide-react';
import { colors } from '../../constants/colors';
import { AddTrainingDialog } from './AddTrainingDialog';
import { EditTrainingDialog } from './EditTrainingDialog';
import { DeleteTrainingDialog } from './DeleteTrainingDialog';
import useFirebase from '../../hooks/useFirebase';
import PageHeader from '../../ui/PageHeader';
import TourLauncher from '../Tour/TourLauncher';
import {
  ADD_TRAINING_STEPS,
  DELETE_TRAINING_STEPS,
} from '../Tour/steps/trainingSteps';

const Trainings = () => {
  const {
    collections,
    getAllDataFromCollection,
    addDataInCollection,
    updateDataInCollection,
    deleteDataFromCollection,
  } = useFirebase();

  const [trainings, setTrainings] = useState([]);
  const [trainingsLoading, setTrainingsLoading] = useState(true);
  const [mutationLoading, setMutationLoading] = useState(false);

  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedTraining, setSelectedTraining] = useState(null);

  useEffect(() => {
    const load = async () => {
      setTrainingsLoading(true);
      const data = await getAllDataFromCollection(collections.trainings);
      setTrainings(data);
      setTrainingsLoading(false);
    };
    load();
  }, []);

  const handleAdd = async (data) => {
    setMutationLoading(true);
    const id = await addDataInCollection(collections.trainings, data);
    if (id) {
      setTrainings((prev) => [...prev, { ...data, id }]);
    }
    setMutationLoading(false);
    setAddOpen(false);
  };

  const handleUpdate = async (data) => {
    if (!selectedTraining) return;
    setMutationLoading(true);
    const success = await updateDataInCollection(collections.trainings, selectedTraining.id, data);
    if (success) {
      setTrainings((prev) =>
        prev.map((t) => (t.id === selectedTraining.id ? { ...t, ...data } : t))
      );
      setSelectedTraining((prev) => ({ ...prev, ...data }));
    }
    setMutationLoading(false);
    setEditOpen(false);
  };

  const handleDelete = async () => {
    if (!selectedTraining) return;
    setMutationLoading(true);
    const success = await deleteDataFromCollection(collections.trainings, selectedTraining.id);
    if (success) {
      setTrainings((prev) => prev.filter((t) => t.id !== selectedTraining.id));
      setSelectedTraining(null);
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
          title="Trainings"
          subtitle="Manage training modules for your team"
        />
        <button
          data-tour="trainings-add-button"
          onClick={() => setAddOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium text-white hover:opacity-90 self-start sm:self-auto"
          style={{ backgroundColor: colors.secondary }}
        >
          <Plus className="w-4 h-4" />
          Add Training
        </button>
      </div>

      <TourLauncher
        className="mb-6"
        tours={[
          { id: 'add-training', label: 'Help me add a training', steps: ADD_TRAINING_STEPS },
          { id: 'delete-training', label: 'Help me delete a training', steps: DELETE_TRAINING_STEPS },
        ]}
      />

      {/* Content */}
      {trainingsLoading ? (
        <div className="flex items-center justify-center gap-2 py-20">
          <div
            className="w-6 h-6 border-2 border-t-transparent rounded-full animate-spin"
            style={{ borderColor: colors.secondary }}
          />
          <span className="text-sm" style={{ color: colors.slateGrayMedium }}>
            Loading trainings...
          </span>
        </div>
      ) : trainings.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center py-20 rounded-xl border"
          style={{ borderColor: colors.slateGrayLight, backgroundColor: colors.white }}
        >
          <div
            className="flex items-center justify-center w-16 h-16 rounded-full mb-4"
            style={{ backgroundColor: colors.tealBackground }}
          >
            <BookOpen className="w-8 h-8" style={{ color: colors.secondary }} />
          </div>
          <p className="text-lg font-medium mb-1" style={{ color: colors.primary }}>
            No trainings yet
          </p>
          <p className="text-sm mb-5" style={{ color: colors.slateGrayMedium }}>
            Add your first training to get started.
          </p>
          <button
            onClick={() => setAddOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-md text-sm text-white hover:opacity-90"
            style={{ backgroundColor: colors.secondary }}
          >
            <Plus className="w-4 h-4" />
            Add Training
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {trainings.map((training) => (
            <div
              key={training.id}
              className="rounded-xl border p-5 flex flex-col gap-3"
              style={{ borderColor: colors.slateGrayLight, backgroundColor: colors.white }}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="flex items-center justify-center w-10 h-10 rounded-lg shrink-0"
                    style={{ backgroundColor: colors.tealBackground }}
                  >
                    <BookOpen className="w-5 h-5" style={{ color: colors.secondary }} />
                  </div>
                  <p
                    className="font-semibold text-sm leading-snug"
                    style={{ color: colors.primary }}
                  >
                    {training.title}
                  </p>
                </div>
                <button
                  data-tour="training-edit-button"
                  onClick={() => {
                    setSelectedTraining(training);
                    setEditOpen(true);
                  }}
                  className="p-1.5 rounded-md border hover:bg-gray-50 shrink-0"
                  style={{ borderColor: colors.slateGrayLight, color: colors.secondary }}
                >
                  <Edit className="w-4 h-4" />
                </button>
              </div>

              {training.description ? (
                <p className="text-xs leading-relaxed" style={{ color: colors.slateGrayMedium }}>
                  {training.description}
                </p>
              ) : null}
            </div>
          ))}
        </div>
      )}

      {/* Dialogs */}
      <AddTrainingDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        onSave={handleAdd}
        loading={mutationLoading}
      />
      {selectedTraining && (
        <>
          <EditTrainingDialog
            open={editOpen}
            onOpenChange={setEditOpen}
            training={selectedTraining}
            onSave={handleUpdate}
            onDelete={() => {
              setEditOpen(false);
              setDeleteOpen(true);
            }}
            loading={mutationLoading}
          />
          <DeleteTrainingDialog
            open={deleteOpen}
            onOpenChange={setDeleteOpen}
            training={selectedTraining}
            onConfirm={handleDelete}
            loading={mutationLoading}
          />
        </>
      )}
    </div>
  );
};

export default Trainings;
