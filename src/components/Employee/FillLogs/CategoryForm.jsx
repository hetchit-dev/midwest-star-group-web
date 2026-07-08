import { AlertCircle, ArrowLeft, FileText } from "lucide-react";
import { Button } from "../../../ui/Button";
import { TYPE, isAcknowledgement, isRequired } from "./questionTypes";
import {
  AcknowledgementInput,
  DescriptiveInput,
  MediaUploadInput,
  MultiSelectHoursInput,
  MultiSelectInput,
  NotesBlock,
  NumericInput,
  ProgressBar,
  SingleSelectHoursInput,
  SingleSelectInput,
  TypeBadge,
} from "./QuestionInput";

const CategoryForm = ({
  pageTopRef,
  category,
  questions,
  catAnswers,
  onAnswer,
  onSave,
  onBack,
  isSubmitting,
  currentIndex,
  totalCategories,
}) => {
  const blockingReasons = questions.reduce((acc, q) => {
    if (isAcknowledgement(q)) {
      const selected = Array.isArray(catAnswers[q.id]) ? catAnswers[q.id] : [];
      const remaining = (q.options || []).length - selected.length;
      if (remaining > 0) {
        acc.push(`${remaining} acknowledgement item${remaining !== 1 ? "s" : ""} remaining`);
      }
    }
    if (q.questionType === TYPE.MEDIA_UPLOAD) {
      const files = Array.isArray(catAnswers[q.id]) ? catAnswers[q.id] : [];
      if (files.length === 0) acc.push(`"${q.title}" requires a file`);
    }
    return acc;
  }, []);

  const canSave = blockingReasons.length === 0 && !isSubmitting;

  return (
    <div ref={pageTopRef} className="min-h-screen bg-background">
      <div className="bg-surface border-b border-border px-4 sm:px-6 py-4 sticky top-0 z-10">
        <div className="flex items-center gap-3 mb-3">
          <button
            onClick={onBack}
            className="p-2 rounded-lg hover:bg-border transition"
          >
            <ArrowLeft className="w-5 h-5 text-primary-700" />
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="text-base font-semibold text-primary-700 truncate">
              {category.title || category.name}
            </h1>
            {category.description && (
              <p className="text-xs text-muted-dark truncate">{category.description}</p>
            )}
          </div>
        </div>
        <ProgressBar current={currentIndex} total={totalCategories} />
      </div>

      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        {questions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center text-muted-dark gap-3">
            <FileText className="w-10 h-10 opacity-30" />
            <p className="text-sm">No questions in this category.</p>
          </div>
        ) : (
          questions.map((q, qi) => {
            const ack = isAcknowledgement(q);
            const answer = catAnswers[q.id];

            return (
              <div
                key={q.id}
                className={`rounded-2xl border p-5 shadow-sm ${
                  ack ? "bg-indigo-50/40 border-indigo-200" : "bg-surface border-border"
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${
                      ack ? "bg-indigo-100 text-indigo-600" : "bg-primary-100 text-primary-600"
                    }`}
                  >
                    {qi + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-semibold text-primary-800 leading-snug">
                        {q.title}
                      </p>
                      {isRequired(q) && (
                        <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide bg-red-100 text-red-600">
                          Required
                        </span>
                      )}
                    </div>
                    <TypeBadge qt={q.questionType} ack={ack} />
                  </div>
                </div>

                <NotesBlock notes={q.notes} />

                <div className="mt-1 pl-9">
                  {q.questionType === TYPE.DESCRIPTIVE && (
                    <DescriptiveInput
                      value={answer}
                      onChange={(v) => onAnswer(q.id, v)}
                    />
                  )}
                  {q.questionType === TYPE.NUMERIC && (
                    <NumericInput
                      value={answer}
                      onChange={(v) => onAnswer(q.id, v)}
                    />
                  )}
                  {q.questionType === TYPE.SINGLE_SELECT && (
                    <SingleSelectInput
                      options={q.options || []}
                      value={answer}
                      onChange={(v) => onAnswer(q.id, v)}
                    />
                  )}
                  {q.questionType === TYPE.SINGLE_SELECT_HOURS && (
                    <SingleSelectHoursInput
                      options={q.options || []}
                      value={answer}
                      onChange={(v) => onAnswer(q.id, v)}
                    />
                  )}
                  {q.questionType === TYPE.MULTI_SELECT && ack && (
                    <AcknowledgementInput
                      options={q.options || []}
                      value={Array.isArray(answer) ? answer : []}
                      onChange={(v) => onAnswer(q.id, v)}
                    />
                  )}
                  {q.questionType === TYPE.MULTI_SELECT && !ack && (
                    <MultiSelectInput
                      options={q.options || []}
                      value={Array.isArray(answer) ? answer : []}
                      onChange={(v) => onAnswer(q.id, v)}
                      minSelect={q.minSelect || 0}
                    />
                  )}
                  {q.questionType === TYPE.MULTI_SELECT_HOURS && (
                    <MultiSelectHoursInput
                      options={q.options || []}
                      value={Array.isArray(answer) ? answer : []}
                      onChange={(v) => onAnswer(q.id, v)}
                      minSelect={q.minSelect || 0}
                    />
                  )}
                  {q.questionType === TYPE.MEDIA_UPLOAD && (
                    <MediaUploadInput
                      value={Array.isArray(answer) ? answer : []}
                      onChange={(v) => onAnswer(q.id, v)}
                    />
                  )}
                </div>
              </div>
            );
          })
        )}

        {blockingReasons.length > 0 && (
          <div className="flex gap-2 p-4 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-800">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <ul className="space-y-0.5">
              {blockingReasons.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex gap-3 pt-2 pb-8">
          <Button
            className="flex-1 py-3 text-base"
            onClick={onSave}
            disabled={!canSave}
          >
            {isSubmitting ? "Saving…" : "Save & Return"}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CategoryForm;
