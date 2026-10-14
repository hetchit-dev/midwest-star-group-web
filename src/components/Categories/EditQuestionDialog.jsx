import { useState, useEffect } from 'react';
import { GripVertical, X, Trash2 } from 'lucide-react';
import { colors } from '../../constants/colors';

const QUESTION_TYPES = [
  { value: 'descriptive', label: 'Descriptive (Text)' },
  { value: 'numeric', label: 'Numeric' },
  { value: 'single-select', label: 'Single Select' },
  { value: 'single-select-hours', label: 'Single Select (with Hours)' },
  { value: 'multi-select', label: 'Multi Select' },
  { value: 'multi-select-hours', label: 'Multi Select (with Hours)' },
  { value: 'media-upload', label: 'Media Upload' },
];

const SELECT_TYPES = ['single-select', 'single-select-hours', 'multi-select', 'multi-select-hours'];
const MULTI_SELECT_TYPES = ['multi-select', 'multi-select-hours'];

export function EditQuestionDialog({ open, onOpenChange, question, onSave, onDelete, loading }) {
  const [title, setTitle] = useState('');
  const [type, setType] = useState('descriptive');
  const [sendNotification, setSendNotification] = useState(false);
  const [options, setOptions] = useState([]);
  const [currentOption, setCurrentOption] = useState('');
  const [optionError, setOptionError] = useState('');
  const [minSelect, setMinSelect] = useState(1);
  const [notes, setNotes] = useState('');
  const [draggingIndex, setDraggingIndex] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);

  useEffect(() => {
    if (open && question) {
      setTitle(question.title);
      setType(question.type);
      setSendNotification(question.sendNotification);
      setOptions(question.options || []);
      setCurrentOption('');
      setMinSelect(question.minSelect ?? 0);
      setNotes(question.notes ?? '');
    }
  }, [open, question]);

  const handleAddOption = () => {
    const trimmed = currentOption.trim();
    if (!trimmed) return;
    if (options.includes(trimmed)) {
      setOptionError(`"${trimmed}" already exists.`);
      return;
    }
    setOptions([...options, trimmed]);
    setCurrentOption('');
    setOptionError('');
  };

  const handleRemoveOption = (index) => {
    const updated = options.filter((_, i) => i !== index);
    setOptions(updated);
    if (minSelect > updated.length && updated.length > 0) {
      setMinSelect(updated.length);
    }
  };

  const handleDragStart = (index) => setDraggingIndex(index);

  const handleDragOver = (e, index) => {
    e.preventDefault();
    setDragOverIndex(index);
  };

  const handleDrop = (index) => {
    if (draggingIndex === null || draggingIndex === index) return;
    const reordered = [...options];
    const [moved] = reordered.splice(draggingIndex, 1);
    reordered.splice(index, 0, moved);
    setOptions(reordered);
    setDraggingIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDraggingIndex(null);
    setDragOverIndex(null);
  };

  const handleTypeChange = (newType) => {
    setType(newType);
    if (!MULTI_SELECT_TYPES.includes(newType)) {
      setMinSelect(1);
    }
  };

  const handleMinSelectChange = (val) => {
    const num = Number(val);
    if (num < 0) return setMinSelect(0);
    if (options.length > 0 && num > options.length) return setMinSelect(options.length);
    setMinSelect(num);
  };

  const handleSave = () => {
    if (!title.trim()) {
      alert('Please enter a question title');
      return;
    }
    if (SELECT_TYPES.includes(type) && options.length === 0) {
      alert('Please add at least one option for select type questions');
      return;
    }
    if (MULTI_SELECT_TYPES.includes(type) && minSelect > options.length) {
      alert(`Minimum selections (${minSelect}) cannot exceed total options (${options.length})`);
      return;
    }
    onSave({
      title: title.trim(),
      type,
      sendNotification,
      options: SELECT_TYPES.includes(type) ? options : [],
      minSelect: MULTI_SELECT_TYPES.includes(type) ? minSelect : null,
      notes: notes.trim() || null,
    });
  };

  const showOptions = SELECT_TYPES.includes(type);

  if (!open || !question) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50 p-4">
      <div
        className="w-full max-w-lg rounded-xl shadow-xl"
        style={{ backgroundColor: colors.white }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b" style={{ borderColor: colors.slateGrayLight }}>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: colors.primary }}>Edit Question</h2>
            <p className="text-sm mt-0.5" style={{ color: colors.slateGrayDark }}>
              Update question details or delete this question.
            </p>
          </div>
          <button
            onClick={() => onOpenChange(false)}
            className="p-1.5 rounded-lg hover:bg-gray-100"
            style={{ color: colors.slateGrayMedium }}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-4 max-h-[70vh] overflow-y-auto">
          {/* Title */}
          <div>
            <label className="block mb-1.5 text-sm font-medium" style={{ color: colors.primary }}>
              Question Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary-500"
              style={{ border: `1px solid ${colors.slateGrayLight}` }}
            />
          </div>

          {/* Type */}
          <div>
            <label className="block mb-1.5 text-sm font-medium" style={{ color: colors.primary }}>
              Question Type *
            </label>
            <select
              value={type}
              onChange={(e) => handleTypeChange(e.target.value)}
              className="w-full rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary-500"
              style={{ border: `1px solid ${colors.slateGrayLight}`, color: colors.primary }}
            >
              {QUESTION_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>

          {/* Options */}
          {showOptions && (
            <div>
              <label className="block mb-1.5 text-sm font-medium" style={{ color: colors.primary }}>
                Options *
              </label>
              <div className="space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Enter an option"
                    value={currentOption}
                    onChange={(e) => { setCurrentOption(e.target.value); setOptionError(''); }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddOption();
                      }
                    }}
                    className="flex-1 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary-500"
                    style={{ border: `1px solid ${optionError ? colors.error : colors.slateGrayLight}` }}
                  />
                  <button
                    onClick={handleAddOption}
                    className="px-4 py-2 rounded-md text-sm text-white hover:opacity-90"
                    style={{ backgroundColor: colors.secondary }}
                  >
                    Add
                  </button>
                </div>
                {optionError && (
                  <p className="text-xs mt-1" style={{ color: colors.error }}>{optionError}</p>
                )}
                {options.length > 0 && (
                  <div className="p-3 rounded-lg space-y-1.5" style={{ backgroundColor: colors.offWhite }}>
                    {options.map((option, index) => (
                      <div
                        key={index}
                        draggable
                        onDragStart={() => handleDragStart(index)}
                        onDragOver={(e) => handleDragOver(e, index)}
                        onDrop={() => handleDrop(index)}
                        onDragEnd={handleDragEnd}
                        className="flex items-center gap-2 p-2 rounded transition-colors"
                        style={{
                          backgroundColor: dragOverIndex === index && draggingIndex !== index
                            ? colors.tealBackground
                            : colors.white,
                          border: dragOverIndex === index && draggingIndex !== index
                            ? `1px dashed ${colors.lightPrimary}`
                            : '1px solid transparent',
                          opacity: draggingIndex === index ? 0.4 : 1,
                          cursor: 'grab',
                        }}
                      >
                        <GripVertical className="w-4 h-4 shrink-0" style={{ color: colors.slateGrayLight }} />
                        <span className="text-sm flex-1" style={{ color: colors.primary }}>{option}</span>
                        <button
                          onClick={() => handleRemoveOption(index)}
                          className="p-1 rounded hover:bg-red-50 shrink-0"
                          style={{ color: colors.error }}
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Minimum Selections — multi-select only */}
          {MULTI_SELECT_TYPES.includes(type) && (
            <div>
              <label className="block mb-1.5 text-sm font-medium" style={{ color: colors.primary }}>
                Minimum Selections Required
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  min={0}
                  max={options.length || 1}
                  value={minSelect}
                  onChange={(e) => handleMinSelectChange(e.target.value)}
                  className="w-24 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary-500"
                  style={{ border: `1px solid ${colors.slateGrayLight}` }}
                />
                <span className="text-sm" style={{ color: colors.slateGrayMedium }}>
                  out of {options.length || '—'} option{options.length !== 1 ? 's' : ''}
                </span>
              </div>
              {options.length > 0 && minSelect > options.length && (
                <p className="text-xs mt-1" style={{ color: colors.error }}>
                  Cannot exceed total number of options ({options.length})
                </p>
              )}
            </div>
          )}

          {/* Notes */}
          <div>
            <label className="block mb-1.5 text-sm font-medium" style={{ color: colors.primary }}>
              Additional Notes
            </label>
            <textarea
              placeholder="Optional notes or instructions for this question..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              className="w-full rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary-500 resize-none"
              style={{ border: `1px solid ${colors.slateGrayLight}` }}
            />
          </div>

          {/* Notification */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="editNotification"
              checked={sendNotification}
              onChange={(e) => setSendNotification(e.target.checked)}
              className="w-4 h-4 rounded accent-teal-600"
            />
            <label htmlFor="editNotification" className="text-sm cursor-pointer" style={{ color: colors.slateGrayDark }}>
              Send notification if answered
            </label>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-between items-center px-6 py-4 border-t" style={{ borderColor: colors.slateGrayLight }}>
          <button
            data-tour="question-delete-button"
            onClick={onDelete}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 rounded-md text-sm border hover:bg-red-50 disabled:opacity-60"
            style={{ borderColor: colors.errorLight, color: colors.error }}
          >
            <Trash2 className="w-4 h-4" />
            Delete Question
          </button>
          <div className="flex gap-3">
            <button
              onClick={() => onOpenChange(false)}
              className="px-4 py-2 rounded-md text-sm border hover:bg-gray-50"
              style={{ borderColor: colors.slateGrayLight, color: colors.slateGrayDark }}
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={loading}
              className="px-4 py-2 rounded-md text-sm text-white hover:opacity-90 disabled:opacity-60"
              style={{ backgroundColor: colors.secondary }}
            >
              {loading ? 'Saving...' : 'Update Question'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
