import { useState, useEffect } from 'react';
import { Plus, Edit, Tag } from 'lucide-react';
import { colors } from '../../constants/colors';
import { AddShiftLabelDialog } from './AddShiftLabelDialog';
import { EditShiftLabelDialog } from './EditShiftLabelDialog';
import { DeleteShiftLabelDialog } from './DeleteShiftLabelDialog';
import useFirebase from '../../hooks/useFirebase';
import PageHeader from '../../ui/PageHeader';
import TourLauncher from '../Tour/TourLauncher';
import {
  ADD_SHIFT_LABEL_STEPS,
  DELETE_SHIFT_LABEL_STEPS,
} from '../Tour/steps/shiftLabelSteps';
import { getLabelChipStyle, getLabelColor } from '../../utils/labelColors';

const ShiftLabels = () => {
  const {
    collections,
    getAllDataFromCollection,
    addDataInCollection,
    updateDataInCollection,
    deleteDataFromCollection,
  } = useFirebase();

  const [shiftLabels, setShiftLabels] = useState([]);
  const [shiftLabelsLoading, setShiftLabelsLoading] = useState(true);
  const [mutationLoading, setMutationLoading] = useState(false);

  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedShiftLabel, setSelectedShiftLabel] = useState(null);

  useEffect(() => {
    const load = async () => {
      setShiftLabelsLoading(true);
      const data = await getAllDataFromCollection(collections.shiftLabels);
      setShiftLabels(data);
      setShiftLabelsLoading(false);
    };
    load();
  }, []);

  const handleAdd = async (data) => {
    setMutationLoading(true);
    const id = await addDataInCollection(collections.shiftLabels, data);
    if (id) {
      setShiftLabels((prev) => [...prev, { ...data, id }]);
    }
    setMutationLoading(false);
    setAddOpen(false);
  };

  const handleUpdate = async (data) => {
    if (!selectedShiftLabel) return;
    setMutationLoading(true);
    const success = await updateDataInCollection(
      collections.shiftLabels,
      selectedShiftLabel.id,
      data,
    );
    if (success) {
      setShiftLabels((prev) =>
        prev.map((l) => (l.id === selectedShiftLabel.id ? { ...l, ...data } : l))
      );
      setSelectedShiftLabel((prev) => ({ ...prev, ...data }));
    }
    setMutationLoading(false);
    setEditOpen(false);
  };

  const handleDelete = async () => {
    if (!selectedShiftLabel) return;
    setMutationLoading(true);
    const success = await deleteDataFromCollection(
      collections.shiftLabels,
      selectedShiftLabel.id,
    );
    if (success) {
      setShiftLabels((prev) => prev.filter((l) => l.id !== selectedShiftLabel.id));
      setSelectedShiftLabel(null);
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
          title="Shift Labels"
          subtitle="Manage the labels that can be attached to shifts"
        />
        <button
          data-tour="shift-labels-add-button"
          onClick={() => setAddOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium text-white hover:opacity-90 self-start sm:self-auto"
          style={{ backgroundColor: colors.secondary }}
        >
          <Plus className="w-4 h-4" />
          Add Shift Label
        </button>
      </div>

      <TourLauncher
        className="mb-6"
        tours={[
          { id: 'add-shift-label', label: 'Help me add a shift label', steps: ADD_SHIFT_LABEL_STEPS },
          { id: 'delete-shift-label', label: 'Help me delete a shift label', steps: DELETE_SHIFT_LABEL_STEPS },
        ]}
      />

      {/* Content */}
      {shiftLabelsLoading ? (
        <div className="flex justify-center py-20">
          <div
            className="w-7 h-7 border-2 border-t-transparent rounded-full animate-spin"
            style={{ borderColor: colors.secondary }}
          />
        </div>
      ) : shiftLabels.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center py-20 rounded-xl border"
          style={{ borderColor: colors.slateGrayLight, backgroundColor: colors.white }}
        >
          <div
            className="flex items-center justify-center w-16 h-16 rounded-full mb-4"
            style={{ backgroundColor: colors.tealBackground }}
          >
            <Tag className="w-8 h-8" style={{ color: colors.secondary }} />
          </div>
          <p className="text-lg font-medium mb-1" style={{ color: colors.primary }}>
            No shift labels yet
          </p>
          <p className="text-sm mb-5" style={{ color: colors.slateGrayMedium }}>
            Add your first shift label to get started.
          </p>
          <button
            onClick={() => setAddOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-md text-sm text-white hover:opacity-90"
            style={{ backgroundColor: colors.secondary }}
          >
            <Plus className="w-4 h-4" />
            Add Shift Label
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {shiftLabels.map((shiftLabel) => (
            <div
              key={shiftLabel.id}
              className="rounded-xl border p-5 flex flex-col gap-3"
              style={{ borderColor: colors.slateGrayLight, backgroundColor: colors.white }}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="flex items-center justify-center w-10 h-10 rounded-lg shrink-0 border"
                    style={getLabelChipStyle(getLabelColor(shiftLabel))}
                  >
                    <Tag className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p
                      className="font-semibold text-sm leading-snug"
                      style={{ color: colors.primary }}
                    >
                      {shiftLabel.title}
                    </p>
                    {/* How the chip reads on the schedule */}
                    <span
                      className="inline-block mt-1 text-[10px] px-2 py-0.5 rounded font-medium border"
                      style={getLabelChipStyle(getLabelColor(shiftLabel))}
                    >
                      {shiftLabel.title}
                    </span>
                  </div>
                </div>
                <button
                  data-tour="shift-label-edit-button"
                  onClick={() => {
                    setSelectedShiftLabel(shiftLabel);
                    setEditOpen(true);
                  }}
                  className="p-1.5 rounded-md border hover:bg-gray-50 shrink-0"
                  style={{ borderColor: colors.slateGrayLight, color: colors.secondary }}
                >
                  <Edit className="w-4 h-4" />
                </button>
              </div>

              {shiftLabel.description ? (
                <p className="text-xs leading-relaxed" style={{ color: colors.slateGrayMedium }}>
                  {shiftLabel.description}
                </p>
              ) : null}
            </div>
          ))}
        </div>
      )}

      {/* Dialogs */}
      <AddShiftLabelDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        onSave={handleAdd}
        loading={mutationLoading}
      />
      {selectedShiftLabel && (
        <>
          <EditShiftLabelDialog
            open={editOpen}
            onOpenChange={setEditOpen}
            shiftLabel={selectedShiftLabel}
            onSave={handleUpdate}
            onDelete={() => {
              setEditOpen(false);
              setDeleteOpen(true);
            }}
            loading={mutationLoading}
          />
          <DeleteShiftLabelDialog
            open={deleteOpen}
            onOpenChange={setDeleteOpen}
            shiftLabel={selectedShiftLabel}
            onConfirm={handleDelete}
            loading={mutationLoading}
          />
        </>
      )}
    </div>
  );
};

export default ShiftLabels;
