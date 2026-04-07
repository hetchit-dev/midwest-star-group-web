import { useState, useEffect } from 'react';
import { Clock, Trash2, X } from 'lucide-react';
import { colors } from '../../constants/colors';

export function EditCategoryDialog({ open, onOpenChange, category, onSave, onDelete, loading }) {
  const [hours, setHours] = useState('1');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');

  useEffect(() => {
    if (open && category) {
      setHours(String(category.hours || 1));
      setTitle(category.title);
      setDescription(category.description);
      setAmount(String(category.amount));
    }
  }, [open, category]);

  const handleSave = () => {
    if (!hours || hours === '0') {
      alert('Please select estimated hours to complete');
      return;
    }
    if (!title.trim()) {
      alert('Please enter a category name');
      return;
    }
    if (!description.trim()) {
      alert('Please enter a description');
      return;
    }
    const parsedAmount = parseFloat(amount);
    if (!amount || isNaN(parsedAmount) || parsedAmount <= 0) {
      alert('Please enter a valid amount');
      return;
    }
    onSave({ title: title.trim(), description: description.trim(), amount: parsedAmount, hours: Number(hours) });
  };

  if (!open || !category) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50 p-4">
      <div
        className="w-full max-w-lg rounded-xl shadow-xl"
        style={{ backgroundColor: colors.white }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b" style={{ borderColor: colors.slateGrayLight }}>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: colors.primary }}>Edit Category</h2>
            <p className="text-sm mt-0.5" style={{ color: colors.slateGrayDark }}>
              Update category details or delete this category.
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
          {/* Hours */}
          <div>
            <label className="block mb-1.5 text-sm font-medium" style={{ color: colors.primary }}>
              <span className="flex items-center gap-2">
                <Clock className="w-4 h-4" style={{ color: colors.secondary }} />
                Estimated Hours to Complete *
              </span>
            </label>
            <select
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              className="w-full rounded-md px-3 py-2 text-sm outline-none focus:ring-2"
              style={{
                border: `2px solid ${colors.secondary}`,
                color: colors.primary,
              }}
            >
              {Array.from({ length: 10 }, (_, i) => i + 1).map((h) => (
                <option key={h} value={String(h)}>
                  {h} {h === 1 ? 'hour' : 'hours'}
                </option>
              ))}
            </select>
          </div>

          {/* Name */}
          <div>
            <label className="block mb-1.5 text-sm font-medium" style={{ color: colors.primary }}>
              Category Name *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary-500"
              style={{ border: `1px solid ${colors.slateGrayLight}` }}
            />
          </div>

          {/* Description */}
          <div>
            <label className="block mb-1.5 text-sm font-medium" style={{ color: colors.primary }}>
              Description *
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary-500 resize-none"
              style={{ border: `1px solid ${colors.slateGrayLight}` }}
            />
          </div>

          {/* Amount */}
          <div>
            <label className="block mb-1.5 text-sm font-medium" style={{ color: colors.primary }}>
              Amount ($) *
            </label>
            <input
              type="number"
              min={0}
              step={0.01}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary-500"
              style={{ border: `1px solid ${colors.slateGrayLight}` }}
            />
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
            Delete Category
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
              {loading ? 'Saving...' : 'Update Category'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
