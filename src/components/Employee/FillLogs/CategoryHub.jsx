import { ArrowLeft, CheckCircle2, ChevronRight, ClipboardList } from "lucide-react";
import { Button } from "../../../ui/Button";

const CategoryHub = ({
  pageTopRef,
  shift,
  categories,
  questionsByCategory,
  completedIds,
  onSelectCategory,
  onFinish,
  onBack,
}) => {
  const fillable = categories.filter(
    (c) => (questionsByCategory[c.id] || []).length > 0,
  );
  const allDone = fillable.length > 0 && fillable.every((c) => completedIds.has(c.id));
  const doneCount = fillable.filter((c) => completedIds.has(c.id)).length;

  return (
    <div ref={pageTopRef} className="min-h-screen bg-background">
      <div className="bg-surface border-b border-border px-4 sm:px-6 py-4 sticky top-0 z-10 flex items-center gap-3">
        <button
          onClick={onBack}
          className="p-2 rounded-lg hover:bg-border transition"
        >
          <ArrowLeft className="w-5 h-5 text-primary-700" />
        </button>
        <div>
          <h1 className="text-base font-semibold text-primary-700">Shift Logs</h1>
          {shift?.start && (
            <p className="text-xs text-muted-dark">
              {shift.name ? `${shift.name} · ` : ""}
              {shift.start}
              {shift.end ? ` – ${shift.end}` : ""}
            </p>
          )}
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        <div
          className={`rounded-2xl p-6 text-white mb-8 shadow-md ${
            allDone ? "bg-green-600" : "bg-primary-700"
          }`}
        >
          {allDone ? (
            <CheckCircle2 className="w-10 h-10 mb-3 opacity-80" />
          ) : (
            <ClipboardList className="w-10 h-10 mb-3 opacity-80" />
          )}
          <h2 className="text-xl font-bold mb-1">
            {allDone ? "All categories completed!" : "Shift Log"}
          </h2>
          <p className="text-sm text-white/80">
            {allDone
              ? "Tap Finish below to submit your shift log."
              : `Tap a category below to fill its questions. ${doneCount} of ${fillable.length} done.`}
          </p>
        </div>

        <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-dark mb-3">
          Categories ({fillable.length})
        </h3>

        <div className="space-y-3 mb-8">
          {categories.map((c, idx) => {
            const qs = questionsByCategory[c.id] || [];
            const done = completedIds.has(c.id);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => onSelectCategory(idx)}
                className={`w-full flex items-center gap-4 rounded-xl px-4 py-3.5 shadow-sm border text-left transition-all ${
                  done
                    ? "bg-green-50 border-green-300 hover:bg-green-100"
                    : "bg-surface border-border hover:border-primary-300 hover:bg-primary-50/40"
                }`}
              >
                {done ? (
                  <CheckCircle2 className="w-8 h-8 text-green-500 shrink-0" />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-600 text-sm font-bold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className={`font-medium text-sm leading-tight ${done ? "text-green-800" : "text-primary-800"}`}>
                    {c.title || c.name}
                  </p>
                  <p className="text-xs text-muted-dark mt-0.5">
                    {done ? "Completed" : `${qs.length} question${qs.length !== 1 ? "s" : ""}`}
                    {c.amount ? ` · $${Number(c.amount).toFixed(2)}` : ""}
                  </p>
                </div>
                <ChevronRight className={`w-4 h-4 shrink-0 ${done ? "text-green-500" : "text-muted-dark"}`} />
              </button>
            );
          })}
        </div>

        {allDone && (
          <Button className="w-full py-3 text-base" onClick={onFinish}>
            Finish &amp; Submit
          </Button>
        )}
      </div>
    </div>
  );
};

export default CategoryHub;
