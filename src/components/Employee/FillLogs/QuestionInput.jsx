import { useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  CheckSquare,
  FileText,
  Hash,
  Info,
  ListChecks,
  ShieldCheck,
  Upload,
  X,
} from "lucide-react";
import { TYPE } from "./questionTypes";

function typeIcon(qt, ack) {
  if (ack) return <ShieldCheck className="w-3.5 h-3.5" />;
  switch (qt) {
    case TYPE.NUMERIC:             return <Hash className="w-3.5 h-3.5" />;
    case TYPE.SINGLE_SELECT:       return <CheckSquare className="w-3.5 h-3.5" />;
    case TYPE.SINGLE_SELECT_HOURS: return <CheckSquare className="w-3.5 h-3.5" />;
    case TYPE.MULTI_SELECT:        return <ListChecks className="w-3.5 h-3.5" />;
    case TYPE.MULTI_SELECT_HOURS:  return <ListChecks className="w-3.5 h-3.5" />;
    case TYPE.MEDIA_UPLOAD:        return <Upload className="w-3.5 h-3.5" />;
    default:                       return <FileText className="w-3.5 h-3.5" />;
  }
}

function typeLabel(qt, ack) {
  if (ack) return "Acknowledgement";
  switch (qt) {
    case TYPE.NUMERIC:             return "Number";
    case TYPE.SINGLE_SELECT:       return "Single select";
    case TYPE.SINGLE_SELECT_HOURS: return "Single select (hours)";
    case TYPE.MULTI_SELECT:        return "Multi select";
    case TYPE.MULTI_SELECT_HOURS:  return "Multi select (hours)";
    case TYPE.MEDIA_UPLOAD:        return "Media upload";
    default:                       return "Text";
  }
}

export function TypeBadge({ qt, ack }) {
  const bg = ack
    ? "bg-indigo-50 text-indigo-600"
    : "bg-primary-50 text-primary-600";
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium mt-1 ${bg}`}>
      {typeIcon(qt, ack)}
      {typeLabel(qt, ack)}
    </span>
  );
}

export function NotesBlock({ notes }) {
  if (!notes) return null;
  return (
    <div className="flex gap-2 mt-3 p-3 rounded-lg bg-amber-50 border border-amber-200 text-sm text-amber-800">
      <Info className="w-4 h-4 shrink-0 mt-0.5" />
      <span>{notes}</span>
    </div>
  );
}

export function DescriptiveInput({ value, onChange }) {
  return (
    <textarea
      rows={4}
      value={value || ""}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Type your answer here…"
      className="w-full mt-3 px-4 py-3 rounded-xl border border-border bg-background text-sm text-primary-800 placeholder:text-muted-dark focus:outline-none focus:ring-2 focus:ring-primary-400 resize-none transition"
    />
  );
}

export function NumericInput({ value, onChange }) {
  return (
    <input
      type="number"
      value={value ?? ""}
      onChange={(e) =>
        onChange(e.target.value === "" ? "" : Number(e.target.value))
      }
      placeholder="Enter a number…"
      className="mt-3 w-full px-4 py-3 rounded-xl border border-border bg-background text-sm text-primary-800 placeholder:text-muted-dark focus:outline-none focus:ring-2 focus:ring-primary-400 transition [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
    />
  );
}

export function SingleSelectInput({ options, value, onChange }) {
  return (
    <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
      {(options || []).map((opt) => {
        const selected = value === opt;
        return (
          <button
            key={opt}
            type="button"
            onClick={() => onChange(selected ? "" : opt)}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-sm font-medium text-left transition-all ${
              selected
                ? "border-primary-500 bg-primary-50 text-primary-700 shadow-sm"
                : "border-border bg-surface text-primary-800 hover:border-primary-300 hover:bg-primary-50/50"
            }`}
          >
            <span
              className={`w-4 h-4 rounded-full border-2 shrink-0 flex items-center justify-center transition-colors ${
                selected ? "border-primary-500 bg-primary-500" : "border-muted-dark"
              }`}
            >
              {selected && <span className="w-1.5 h-1.5 rounded-full bg-white block" />}
            </span>
            {opt}
          </button>
        );
      })}
    </div>
  );
}

// Single select where the chosen option also needs an hours value attached.
// Answer shape: { option: string, hours: number|"" } | null
export function SingleSelectHoursInput({ options, value, onChange }) {
  const selectedOption = value?.option ?? "";

  const select = (opt) => {
    onChange(selectedOption === opt ? null : { option: opt, hours: "" });
  };

  const updateHours = (hours) => {
    if (!value?.option) return;
    onChange({ ...value, hours });
  };

  return (
    <div className="mt-3 space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {(options || []).map((opt) => {
          const selected = selectedOption === opt;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => select(opt)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-sm font-medium text-left transition-all ${
                selected
                  ? "border-primary-500 bg-primary-50 text-primary-700 shadow-sm"
                  : "border-border bg-surface text-primary-800 hover:border-primary-300 hover:bg-primary-50/50"
              }`}
            >
              <span
                className={`w-4 h-4 rounded-full border-2 shrink-0 flex items-center justify-center transition-colors ${
                  selected ? "border-primary-500 bg-primary-500" : "border-muted-dark"
                }`}
              >
                {selected && <span className="w-1.5 h-1.5 rounded-full bg-white block" />}
              </span>
              {opt}
            </button>
          );
        })}
      </div>

      {selectedOption && (
        <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl border border-border bg-background">
          <span className="flex-1 text-sm text-primary-800 truncate">{selectedOption}</span>
          <input
            type="number"
            min="0"
            step="0.25"
            value={value?.hours ?? ""}
            onChange={(e) => updateHours(e.target.value === "" ? "" : Number(e.target.value))}
            placeholder="Hours"
            className="w-24 px-3 py-1.5 rounded-lg border border-border bg-surface text-sm text-primary-800 text-right focus:outline-none focus:ring-2 focus:ring-primary-400 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
          />
          <span className="text-xs text-muted-dark shrink-0">hrs</span>
        </div>
      )}
    </div>
  );
}

export function MultiSelectInput({ options, value = [], onChange, minSelect = 0 }) {
  const toggle = (opt) => {
    const next = value.includes(opt)
      ? value.filter((v) => v !== opt)
      : [...value, opt];
    onChange(next);
  };

  return (
    <div className="mt-3 space-y-2">
      {minSelect > 0 && (
        <p className="text-xs text-muted-dark mb-1">
          Select at least {minSelect} option{minSelect !== 1 ? "s" : ""}
          {value.length > 0 && (
            <span className="ml-1 text-primary-600 font-medium">
              ({value.length} selected)
            </span>
          )}
        </p>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {(options || []).map((opt) => {
          const checked = value.includes(opt);
          return (
            <button
              key={opt}
              type="button"
              onClick={() => toggle(opt)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-sm font-medium text-left transition-all ${
                checked
                  ? "border-primary-500 bg-primary-50 text-primary-700 shadow-sm"
                  : "border-border bg-surface text-primary-800 hover:border-primary-300 hover:bg-primary-50/50"
              }`}
            >
              <span
                className={`w-4 h-4 rounded border-2 shrink-0 flex items-center justify-center transition-colors ${
                  checked ? "border-primary-500 bg-primary-500" : "border-muted-dark"
                }`}
              >
                {checked && (
                  <svg className="w-2.5 h-2.5 text-white" viewBox="0 0 10 10" fill="none">
                    <path
                      d="M1.5 5l2.5 2.5 5-5"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </span>
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// Multi select where each selected option also needs its own hours value.
// Answer shape: Array<{ option: string, hours: number|"" }>
export function MultiSelectHoursInput({ options, value = [], onChange, minSelect = 0 }) {
  const selectedOptions = value.map((v) => v.option);

  const toggle = (opt) => {
    const next = selectedOptions.includes(opt)
      ? value.filter((v) => v.option !== opt)
      : [...value, { option: opt, hours: "" }];
    onChange(next);
  };

  const updateHours = (opt, hours) => {
    onChange(value.map((v) => (v.option === opt ? { ...v, hours } : v)));
  };

  return (
    <div className="mt-3 space-y-3">
      {minSelect > 0 && (
        <p className="text-xs text-muted-dark mb-1">
          Select at least {minSelect} option{minSelect !== 1 ? "s" : ""}
          {value.length > 0 && (
            <span className="ml-1 text-primary-600 font-medium">
              ({value.length} selected)
            </span>
          )}
        </p>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {(options || []).map((opt) => {
          const checked = selectedOptions.includes(opt);
          return (
            <button
              key={opt}
              type="button"
              onClick={() => toggle(opt)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-sm font-medium text-left transition-all ${
                checked
                  ? "border-primary-500 bg-primary-50 text-primary-700 shadow-sm"
                  : "border-border bg-surface text-primary-800 hover:border-primary-300 hover:bg-primary-50/50"
              }`}
            >
              <span
                className={`w-4 h-4 rounded border-2 shrink-0 flex items-center justify-center transition-colors ${
                  checked ? "border-primary-500 bg-primary-500" : "border-muted-dark"
                }`}
              >
                {checked && (
                  <svg className="w-2.5 h-2.5 text-white" viewBox="0 0 10 10" fill="none">
                    <path
                      d="M1.5 5l2.5 2.5 5-5"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </span>
              {opt}
            </button>
          );
        })}
      </div>

      {value.length > 0 && (
        <div className="space-y-2 pt-1">
          <p className="text-xs font-medium text-muted-dark">Hours per selection</p>
          {value.map(({ option, hours }) => (
            <div
              key={option}
              className="flex items-center gap-3 px-4 py-2.5 rounded-xl border border-border bg-background"
            >
              <span className="flex-1 text-sm text-primary-800 truncate">{option}</span>
              <input
                type="number"
                min="0"
                step="0.25"
                value={hours ?? ""}
                onChange={(e) => updateHours(option, e.target.value === "" ? "" : Number(e.target.value))}
                placeholder="Hours"
                className="w-24 px-3 py-1.5 rounded-lg border border-border bg-surface text-sm text-primary-800 text-right focus:outline-none focus:ring-2 focus:ring-primary-400 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              />
              <span className="text-xs text-muted-dark shrink-0">hrs</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function AcknowledgementInput({ options, value = [], onChange }) {
  const total = (options || []).length;
  const doneCount = value.length;
  const allDone = doneCount === total && total > 0;

  const toggle = (opt) => {
    const next = value.includes(opt)
      ? value.filter((v) => v !== opt)
      : [...value, opt];
    onChange(next);
  };

  return (
    <div className="mt-4 space-y-3">
      <div
        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium border ${
          allDone
            ? "bg-green-50 border-green-200 text-green-700"
            : "bg-amber-50 border-amber-200 text-amber-700"
        }`}
      >
        {allDone ? (
          <CheckCircle2 className="w-4 h-4 shrink-0" />
        ) : (
          <AlertCircle className="w-4 h-4 shrink-0" />
        )}
        {allDone
          ? "All items acknowledged"
          : `${doneCount} of ${total} item${total !== 1 ? "s" : ""} acknowledged`}
      </div>

      <div className="space-y-2">
        {(options || []).map((opt, idx) => {
          const checked = value.includes(opt);
          return (
            <button
              key={opt}
              type="button"
              onClick={() => toggle(opt)}
              className={`w-full flex items-start gap-3 px-4 py-3.5 rounded-xl border text-sm text-left transition-all ${
                checked
                  ? "border-green-400 bg-green-50 text-green-800"
                  : "border-border bg-surface text-primary-800 hover:border-indigo-300 hover:bg-indigo-50/40"
              }`}
            >
              <span
                className={`mt-0.5 w-5 h-5 rounded border-2 shrink-0 flex items-center justify-center transition-colors ${
                  checked ? "border-green-500 bg-green-500" : "border-muted-dark"
                }`}
              >
                {checked && (
                  <svg className="w-3 h-3 text-white" viewBox="0 0 12 12" fill="none">
                    <path
                      d="M2 6l3 3 5-5"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </span>
              <span className="flex-1 leading-snug">
                <span className="font-semibold mr-1.5 text-muted-dark text-xs">{idx + 1}.</span>
                {opt}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function MediaUploadInput({ value = [], onChange }) {
  const inputRef = useRef(null);
  // Rich items kept locally for preview; only names are pushed to parent via onChange
  const [fileItems, setFileItems] = useState(() =>
    (value || []).map((item) =>
      typeof item === "string"
        ? { id: `init-${item}`, name: item, url: null, type: "", file: null }
        : { ...item, file: item.file ?? null },
    )
  );

  const handleFiles = (files) => {
    const newItems = Array.from(files).map((f) => ({
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      name: f.name,
      file: f,
      url: f.type.startsWith("image/") ? URL.createObjectURL(f) : null,
      type: f.type,
    }));
    const updated = [...fileItems, ...newItems];
    setFileItems(updated);
    onChange(updated);
  };

  const remove = (id) => {
    const item = fileItems.find((i) => i.id === id);
    if (item?.url) URL.revokeObjectURL(item.url);
    const updated = fileItems.filter((i) => i.id !== id);
    setFileItems(updated);
    onChange(updated);
  };

  const hasFiles = fileItems.length > 0;
  const imageItems = fileItems.filter((i) => i.url);
  const docItems = fileItems.filter((i) => !i.url);

  return (
    <div className="mt-3 space-y-3">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className={`w-full flex flex-col items-center justify-center gap-2 py-8 rounded-xl border-2 border-dashed transition text-sm ${
          hasFiles
            ? "border-green-400 bg-green-50 text-green-700 hover:bg-green-100"
            : "border-border bg-surface text-muted-dark hover:border-primary-400 hover:bg-primary-50/50 hover:text-primary-600"
        }`}
      >
        <Upload className={`w-6 h-6 ${hasFiles ? "text-green-500" : ""}`} />
        <span className="font-medium">
          {hasFiles ? "Upload another file" : "Click to upload a file"}
        </span>
        <span className="text-xs opacity-70">PNG, JPG, PDF, etc.</span>
      </button>
      <input
        ref={inputRef}
        type="file"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      {/* Image thumbnails */}
      {imageItems.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {imageItems.map((item) => (
            <div
              key={item.id}
              className="relative group rounded-xl overflow-hidden border border-green-200 aspect-square bg-muted"
            >
              <img
                src={item.url}
                alt={item.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/20 sm:bg-black/0 sm:group-hover:bg-black/40 transition-colors" />
              <button
                type="button"
                onClick={() => remove(item.id)}
                className="absolute top-1.5 right-1.5 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity w-7 h-7 rounded-full bg-white/90 flex items-center justify-center text-red-500 shadow-sm hover:bg-white"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-0 left-0 right-0 bg-linear-to-t from-black/60 to-transparent px-2 py-1.5">
                <p className="text-white text-[10px] truncate leading-tight">{item.name}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Non-image file list */}
      {docItems.length > 0 && (
        <ul className="space-y-1">
          {docItems.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between px-3 py-2 rounded-lg bg-green-50 border border-green-200 text-sm text-green-800"
            >
              <div className="flex items-center gap-2 min-w-0">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-green-500" />
                <span className="truncate">{item.name}</span>
              </div>
              <button
                type="button"
                onClick={() => remove(item.id)}
                className="shrink-0 ml-2 text-muted-dark hover:text-red-500"
              >
                <X className="w-4 h-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function ProgressBar({ current, total }) {
  const pct = total > 0 ? Math.round((current / total) * 100) : 0;
  return (
    <div className="mb-6">
      <div className="flex items-center justify-between text-xs text-muted-dark mb-1.5">
        <span>Category {current} of {total}</span>
        <span>{pct}%</span>
      </div>
      <div className="w-full h-2 rounded-full bg-border overflow-hidden">
        <div
          className="h-full rounded-full bg-primary-500 transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

