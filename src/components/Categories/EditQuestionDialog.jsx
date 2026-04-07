import { useState, useEffect } from 'react';
import { X, Trash2 } from 'lucide-react';
import { colors } from '../../constants/colors';

const QUESTION_TYPES = [
  { value: 'descriptive', label: 'Descriptive (Text)' },
  { value: 'numeric', label: 'Numeric' },
  { value: 'single-select', label: 'Single Select' },
  { value: 'multi-select', label: 'Multi Select' },
  { value: 'media-upload', label: 'Media Upload' },
];

export function EditQuestionDialog({ open, onOpenChange, question, onSave, onDelete, loading }) {
  const [title, setTitle] = useState('');
  const [type, setType] = useState('descriptive');
  const [sendNotification, setSendNotification] = useState(false);
  const [options, setOptions] = useState([]);
  const [currentOption, setCurrentOption] = useState('');

  useEffect(() => {
    if (open && question) {
      setTitle(question.title);
      setType(question.type);
      setSendNotification(question.sendNotification);
      setOptions(question.options || []);
      setCurrentOption('');
    }
  }, [open, question]);

  const handleAddOption = () => {
    const trimmed = currentOption.trim();
    if (trimmed && !options.includes(trimmed)) {
      setOptions([...options, trimmed]);
      setCurrentOption('');
    }
  };

  const handleRemoveOption = (index) => {
    setOptions(options.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    if (!title.trim()) {
      alert('Please enter a question title');
      return;
    }
    if ((type === 'single-select' || type === 'multi-select') && options.length === 0) {
      alert('Please add at least one option for select type questions');
      return;
    }
    onSave({
      title: title.trim(),
      type,
      sendNotification,
      options: type === 'single-select' || type === 'multi-select' ? options : [],
    });
  };

  const showOptions = type === 'single-select' || type === 'multi-select';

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
              onChange={(e) => setType(e.target.value)}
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
                    onChange={(e) => setCurrentOption(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddOption();
                      }
                    }}
                    className="flex-1 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary-500"
                    style={{ border: `1px solid ${colors.slateGrayLight}` }}
                  />
                  <button
                    onClick={handleAddOption}
                    className="px-4 py-2 rounded-md text-sm text-white hover:opacity-90"
                    style={{ backgroundColor: colors.secondary }}
                  >
                    Add
                  </button>
                </div>
                {options.length > 0 && (
                  <div className="p-3 rounded-lg space-y-2" style={{ backgroundColor: colors.offWhite }}>
                    {options.map((option, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-2 rounded"
                        style={{ backgroundColor: colors.white }}
                      >
                        <span className="text-sm" style={{ color: colors.primary }}>{option}</span>
                        <button
                          onClick={() => handleRemoveOption(index)}
                          className="p-1 rounded hover:bg-red-50"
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
