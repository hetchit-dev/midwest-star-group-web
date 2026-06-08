import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  FileText,
  Hash,
  CheckSquare,
  ListChecks,
  ShieldCheck,
  Upload,
  Info,
  X,
} from "lucide-react";
import { Button } from "../../ui/Button";
import useFirebase from "../../hooks/useFirebase";
import { useSelector } from "react-redux";

// ─── Type constants — matches mobile app mapping ──────────────────────────────
// 1=descriptive  2=single-select  3=multi-select  4=numeric  5=media-upload
const TYPE = {
  DESCRIPTIVE: 1,
  SINGLE_SELECT: 2,
  MULTI_SELECT: 3,
  NUMERIC: 4,
  MEDIA_UPLOAD: 5,
};

// Questions that MUST be answered before the category can be submitted.
// Driven entirely by data from Firebase — no hardcoded question names.
//   • Media upload — always mandatory (at least one file)
//   • Acknowledgement multi-select — all options must be checked
function isRequired(q) {
  return q.questionType === TYPE.MEDIA_UPLOAD || isAcknowledgement(q);
}

// A multi-select question is treated as "acknowledgement" (ALL options required)
// Detected by title (any spelling) OR when admin set minSelect = total options.
function isAcknowledgement(q) {
  const byTitle = (q.title || "").toLowerCase().includes("acknowledge");
  const byMinSelect =
    q.questionType === TYPE.MULTI_SELECT &&
    q.minSelect != null &&
    (q.options || []).length > 0 &&
    q.minSelect >= (q.options || []).length;
  return byTitle || byMinSelect;
}

function typeIcon(qt, ack) {
  if (ack) return <ShieldCheck className="w-3.5 h-3.5" />;
  switch (qt) {
    case TYPE.NUMERIC:      return <Hash className="w-3.5 h-3.5" />;
    case TYPE.SINGLE_SELECT: return <CheckSquare className="w-3.5 h-3.5" />;
    case TYPE.MULTI_SELECT:  return <ListChecks className="w-3.5 h-3.5" />;
    case TYPE.MEDIA_UPLOAD:  return <Upload className="w-3.5 h-3.5" />;
    default:                 return <FileText className="w-3.5 h-3.5" />;
  }
}

function typeLabel(qt, ack) {
  if (ack) return "Acknowledgement";
  switch (qt) {
    case TYPE.NUMERIC:      return "Number";
    case TYPE.SINGLE_SELECT: return "Single select";
    case TYPE.MULTI_SELECT:  return "Multi select";
    case TYPE.MEDIA_UPLOAD:  return "Media upload";
    default:                 return "Text";
  }
}

// ─── Shared UI pieces ─────────────────────────────────────────────────────────
function TypeBadge({ qt, ack }) {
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

function NotesBlock({ notes }) {
  if (!notes) return null;
  return (
    <div className="flex gap-2 mt-3 p-3 rounded-lg bg-amber-50 border border-amber-200 text-sm text-amber-800">
      <Info className="w-4 h-4 shrink-0 mt-0.5" />
      <span>{notes}</span>
    </div>
  );
}

// ─── Input components ─────────────────────────────────────────────────────────
function DescriptiveInput({ value, onChange }) {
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

function NumericInput({ value, onChange }) {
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

function SingleSelectInput({ options, value, onChange }) {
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
              {selected && (
                <span className="w-1.5 h-1.5 rounded-full bg-white block" />
              )}
            </span>
            {opt}
          </button>
        );
      })}
    </div>
  );
}

// Regular multi-select — any number of options
function MultiSelectInput({ options, value = [], onChange, minSelect = 0 }) {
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

// Acknowledgement — ALL options must be checked; distinct visual treatment
function AcknowledgementInput({ options, value = [], onChange }) {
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
      {/* Progress indicator */}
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

      {/* Acknowledgement checklist */}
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
              {/* Checkbox */}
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

              {/* Index + text */}
              <span className="flex-1 leading-snug">
                <span className="font-semibold mr-1.5 text-muted-dark text-xs">
                  {idx + 1}.
                </span>
                {opt}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function MediaUploadInput({ value = [], onChange }) {
  const inputRef = useRef(null);
  const hasFiles = value.length > 0;

  const handleFiles = (files) => {
    const names = Array.from(files).map((f) => f.name);
    onChange([...value, ...names]);
  };

  const remove = (name) => onChange(value.filter((v) => v !== name));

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
      {hasFiles && (
        <ul className="space-y-1">
          {value.map((name) => (
            <li
              key={name}
              className="flex items-center justify-between px-3 py-2 rounded-lg bg-green-50 border border-green-200 text-sm text-green-800"
            >
              <div className="flex items-center gap-2 min-w-0">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-green-500" />
                <span className="truncate">{name}</span>
              </div>
              <button
                type="button"
                onClick={() => remove(name)}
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

// ─── Progress bar ─────────────────────────────────────────────────────────────
function ProgressBar({ current, total }) {
  const pct = total > 0 ? Math.round((current / total) * 100) : 0;
  return (
    <div className="mb-6">
      <div className="flex items-center justify-between text-xs text-muted-dark mb-1.5">
        <span>
          Category {current} of {total}
        </span>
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

// ─── Main component ───────────────────────────────────────────────────────────
const EmployeeFillLogs = () => {
  const user = useSelector((state) => state.auth.user);
  const {
    collections,
    buildWhere,
    queries,
    queryDataInCollection,
    queryDataInCollectionById,
    addDataInCollection,
    updateDataInCollection,
  } = useFirebase();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const pageTopRef = useRef(null);

  const [categories, setCategories] = useState([]);
  const [questionsByCategory, setQuestionsByCategory] = useState({});
  const [shift, setShift] = useState(null);
  // 0 = hub/landing, positive = category index (1-based), -1 = all done
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [completedIds, setCompletedIds] = useState(new Set());
  const [dailyLogId, setDailyLogId] = useState(null);
  // Ref mirrors dailyLogId so async functions always read the current value
  // (React state updates are batched and would be stale inside an async call).
  const dailyLogIdRef = useRef(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const cats = await queryDataInCollection(collections.categories);
      setCategories(cats || []);

      const shiftDate      = searchParams.get("shiftDate");
      const shiftStartTime = searchParams.get("shiftStartTime");
      const shiftEndTime   = searchParams.get("shiftEndTime")   || "";
      const shiftName      = searchParams.get("shiftName")      || "";
      const shiftDuration  = searchParams.get("shiftDuration")  || "";

      // Load existing daily log for this shift to restore completed categories
      let resolvedDaily = null;

      if (shiftDate && shiftStartTime) {
        setShift({
          date:     shiftDate,
          start:    shiftStartTime,
          end:      shiftEndTime,
          name:     shiftName,
          duration: shiftDuration,
        });

        // Query by userId only (no composite index needed), filter shift client-side
        const allDailyLogs = await queryDataInCollection(
          collections.userDailyLogs,
          buildWhere("userId", queries.equalTo, user.uid),
        );
        const matchingDaily = (allDailyLogs || []).find(
          (d) => d.shift?.date === shiftDate && d.shift?.start === shiftStartTime,
        );
        if (matchingDaily) {
          resolvedDaily = matchingDaily;
          dailyLogIdRef.current = matchingDaily.id;
          setDailyLogId(matchingDaily.id);
          const alreadyDone = new Set(
            Object.values(matchingDaily.logs || {})
              .map((entry) => entry.category?.id)
              .filter(Boolean),
          );
          if (alreadyDone.size > 0) setCompletedIds(alreadyDone);
        }
      } else {
        const allDailyLogs = await queryDataInCollection(
          collections.userDailyLogs,
          buildWhere("userId", queries.equalTo, user.uid),
        );
        if (allDailyLogs?.length) {
          const latest = allDailyLogs.sort(
            (a, b) => (b.timestamp || 0) - (a.timestamp || 0),
          )[0];
          resolvedDaily = latest;
          setShift(latest.shift || null);
          dailyLogIdRef.current = latest.id;
          setDailyLogId(latest.id);
          const alreadyDone = new Set(
            Object.values(latest.logs || {})
              .map((entry) => entry.category?.id)
              .filter(Boolean),
          );
          if (alreadyDone.size > 0) setCompletedIds(alreadyDone);
        }
      }

      const map = {};
      for (const c of cats || []) {
        const qs = await queryDataInCollection(
          collections.questions,
          buildWhere("categoryId", queries.equalTo, c.id),
        );
        map[c.id] = (qs || []).sort(
          (a, b) => (a.priority ?? 0) - (b.priority ?? 0),
        );
      }
      setQuestionsByCategory(map);

      // Backfill earnings entry: if this shift was already paid but the
      // user-earnings write was missed (e.g. before this fix was deployed),
      // create the entry now so transaction history shows up correctly.
      if (resolvedDaily?.paymentRecorded && resolvedDaily.id) {
        try {
          const fillable = (cats || []).filter(
            (c) => (map[c.id] || []).length > 0,
          );
          const earnedAmt =
            resolvedDaily.paymentAmount ??
            fillable.reduce((sum, c) => sum + (Number(c.amount) || 0), 0);
          if (earnedAmt > 0) {
            const existing = await queryDataInCollection(
              collections.userEarnings,
              buildWhere("dailyLogId", queries.equalTo, resolvedDaily.id),
            );
            if (!existing?.length) {
              await addDataInCollection(collections.userEarnings, {
                userId: user.uid,
                amount: earnedAmt,
                date: new Date().toISOString(),
                description: "Earned",
                shiftDate: resolvedDaily.shift?.date || null,
                shiftName: resolvedDaily.shift?.name || null,
                dailyLogId: resolvedDaily.id,
              });
            }
          }
        } catch (backfillErr) {
          console.error("earnings backfill error", backfillErr);
        }
      }

      setLoading(false);
    };
    load();
  }, [user?.uid]);

  // Scroll to top on page change
  useEffect(() => {
    pageTopRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [currentIndex]);

  const handleAnswer = (categoryId, qId, value) => {
    setAnswers((prev) => ({
      ...prev,
      [categoryId]: { ...(prev[categoryId] || {}), [qId]: value },
    }));
  };

  // Returns an error string if any required question isn't fully answered.
  // Required rules come from the data itself — not hardcoded per question name.
  const validateCategory = (category, categoryQuestions) => {
    const catAnswers = answers[category.id] || {};
    for (const q of categoryQuestions) {
      if (isAcknowledgement(q)) {
        const val = catAnswers[q.id];
        const selected = Array.isArray(val) ? val : [];
        const total = (q.options || []).length;
        if (selected.length < total) {
          return `Please acknowledge all ${total} item${total !== 1 ? "s" : ""} under "${q.title}" before continuing.`;
        }
      }
      if (q.questionType === TYPE.MEDIA_UPLOAD) {
        const val = catAnswers[q.id];
        const files = Array.isArray(val) ? val : [];
        if (files.length === 0) {
          return `Please upload at least one file for "${q.title}".`;
        }
      }
    }
    return "";
  };

  // Credit the employee's wallet once all categories with questions are submitted.
  // totalEarned is pre-computed by the caller (who has access to questionsByCategory).
  const creditWalletIfNeeded = async (currentDailyLogId, totalEarned) => {
    if (!currentDailyLogId) return;
    if (totalEarned < 0) return;
    try {
      // Direct document lookup — no composite index needed
      const daily = await queryDataInCollectionById(
        collections.userDailyLogs,
        currentDailyLogId,
      );
      if (!daily) return;

      const alreadyPaid = daily.paymentRecorded;
      const amountToRecord = alreadyPaid
        ? daily.paymentAmount ?? totalEarned
        : totalEarned;

      if (!alreadyPaid) {
        // Credit wallet — find existing doc or create it
        const walletResults = await queryDataInCollection(
          collections.userWallet,
          buildWhere("userId", queries.equalTo, user.uid),
        );
        if (walletResults?.length) {
          const wallet = walletResults[0];
          await updateDataInCollection(collections.userWallet, wallet.id, {
            ...wallet,
            amount: (Number(wallet.amount) || 0) + totalEarned,
          });
        } else {
          await addDataInCollection(collections.userWallet, {
            userId: user.uid,
            amount: totalEarned,
          });
        }
      }

      // Always ensure an earnings entry exists for this shift — handles
      // backfill for sessions where the wallet was credited but no entry was written.
      const existingEarnings = await queryDataInCollection(
        collections.userEarnings,
        buildWhere("dailyLogId", queries.equalTo, currentDailyLogId),
      );
      if (!existingEarnings?.length) {
        await addDataInCollection(collections.userEarnings, {
          userId: user.uid,
          amount: amountToRecord,
          date: new Date().toISOString(),
          description: "Earned",
          shiftDate: daily.shift?.date || null,
          shiftName: daily.shift?.name || null,
          dailyLogId: currentDailyLogId,
        });
      }

      if (!alreadyPaid) {
        // Mark daily log as paid so it can't run again
        await updateDataInCollection(
          collections.userDailyLogs,
          currentDailyLogId,
          { ...daily, paymentRecorded: true, paymentAmount: totalEarned },
        );
      }
    } catch (err) {
      console.error("creditWalletIfNeeded error", err);
    }
  };

  const submitCategory = async (category, categoryQuestions) => {
    const error = validateCategory(category, categoryQuestions);
    if (error) return; // button is already disabled, this is a safety guard

    setIsSubmitting(true);
    try {
      const catAnswers = answers[category.id] || {};
      const logs = {};
      let answeredCount = 0;

      for (const q of categoryQuestions) {
        const a = catAnswers[q.id];
        const isEmpty =
          a === undefined ||
          a === null ||
          (Array.isArray(a) ? a.length === 0 : String(a).trim() === "");
        logs[q.id] = {
          question: { id: q.id, title: q.title },
          questionType: q.questionType,
          answer:
            a ??
            (q.questionType === TYPE.MULTI_SELECT ||
            q.questionType === TYPE.MEDIA_UPLOAD
              ? []
              : ""),
        };
        if (!isEmpty) answeredCount += 1;
      }

      const userLogDoc = {
        userId: user.uid,
        userName: `${user.firstName || ""} ${user.lastName || ""}`.trim(),
        shiftDate: shift?.date || "",
        shiftStartTime: shift?.start || "",
        categoryId: category.id,
        categoryTitle: category.title || category.name,
        logs,
        // Store counts at submission time so the Logs page shows accurate progress
        // even if some questions had no interaction (answer stays empty/default).
        answeredCount,
        totalQuestions: categoryQuestions.length,
        createdAt: Date.now(),
      };

      const newLogId = await addDataInCollection(
        collections.userLogs,
        userLogDoc,
      );

      const summary = {
        category: { id: category.id, title: category.title },
        total: categoryQuestions.length,
        answered: answeredCount,
        amount: category.amount || 0,
      };

      // dailyLogIdRef.current is always current (unlike React state which is stale
      // inside async functions). Use it to decide create vs. update.
      let resolvedDailyLogId = dailyLogIdRef.current;

      if (resolvedDailyLogId) {
        // Fetch existing daily log by ID — direct lookup, no index required
        const daily = await queryDataInCollectionById(
          collections.userDailyLogs,
          resolvedDailyLogId,
        );
        if (daily) {
          const updatedLogs = { ...(daily.logs || {}), [newLogId]: summary };
          const mergedShift = {
            date:     shift?.date     || daily.shift?.date     || "",
            start:    shift?.start    || daily.shift?.start    || "",
            end:      shift?.end      || daily.shift?.end      || "",
            name:     shift?.name     || daily.shift?.name     || "",
            duration: shift?.duration || daily.shift?.duration || "",
          };
          await updateDataInCollection(collections.userDailyLogs, resolvedDailyLogId, {
            ...daily,
            shift: mergedShift,
            logs: updatedLogs,
          });
          // Keep ref in sync (already correct, but be explicit)
          dailyLogIdRef.current = resolvedDailyLogId;
          setDailyLogId(resolvedDailyLogId);
        } else {
          // Doc not found (shouldn't happen) — reset and create fresh
          resolvedDailyLogId = null;
        }
      }

      if (!resolvedDailyLogId) {
        const dl = {
          userId: user.uid,
          userName: `${user.firstName || ""} ${user.lastName || ""}`.trim(),
          timestamp: Date.now(),
          date: shift?.date || new Date().toISOString().slice(0, 10),
          totalCategories: categories.length,
          paymentRecorded: false,
          shift: {
            date: shift?.date || "",
            start: shift?.start || "",
            end: shift?.end || "",
            name: shift?.name || "",
            duration: shift?.duration || "",
          },
          logs: { [newLogId]: summary },
        };
        const id = await addDataInCollection(collections.userDailyLogs, dl);
        resolvedDailyLogId = id;
        dailyLogIdRef.current = id;
        setDailyLogId(id);
      }

      const newCompletedIds = new Set([...completedIds, category.id]);

      // Only categories that actually have questions count toward completion.
      // Empty categories (0 questions) are ignored — they can never be submitted.
      const fillableCategories = categories.filter(
        (c) => (questionsByCategory[c.id] || []).length > 0,
      );
      const allCategoriesDone =
        fillableCategories.length > 0 &&
        fillableCategories.every((c) => newCompletedIds.has(c.id));

      if (allCategoriesDone) {
        // Compute total earned here where questionsByCategory is accessible.
        const totalEarned = fillableCategories.reduce(
          (sum, c) => sum + (Number(c.amount) || 0),
          0,
        );
        await creditWalletIfNeeded(resolvedDailyLogId, totalEarned);
      }

      setCompletedIds(newCompletedIds);
      setCurrentIndex(0); // return to hub
    } catch (err) {
      console.error("submitCategory error", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // ── Loading ────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // ── No shift ───────────────────────────────────────────────────────────────
  if (!shift) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center gap-4">
        <ClipboardList className="w-14 h-14 text-muted-dark opacity-40" />
        <h2 className="text-xl font-semibold text-primary-700">
          No shift selected
        </h2>
        <p className="text-sm text-muted-dark max-w-xs">
          Please start a shift from the dashboard before filling shift logs.
        </p>
        <Button variant="ghost" onClick={() => navigate(-1)}>
          Go back
        </Button>
      </div>
    );
  }

  // ── Hub / landing page ─────────────────────────────────────────────────────
  if (currentIndex === 0) {
    // Only categories with questions count — empty categories are never submittable
    const fillable = categories.filter(
      (c) => (questionsByCategory[c.id] || []).length > 0,
    );
    const allDone = fillable.length > 0 && fillable.every((c) => completedIds.has(c.id));
    const doneCount = fillable.filter((c) => completedIds.has(c.id)).length;

    return (
      <div ref={pageTopRef} className="min-h-screen bg-background">
        {/* Sticky header */}
        <div className="bg-surface border-b border-border px-4 sm:px-6 py-4 sticky top-0 z-10 flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-lg hover:bg-border transition"
          >
            <ArrowLeft className="w-5 h-5 text-primary-700" />
          </button>
          <div>
            <h1 className="text-base font-semibold text-primary-700">
              Shift Logs
            </h1>
            {shift.start && (
              <p className="text-xs text-muted-dark">
                {shift.name ? `${shift.name} · ` : ""}
                {shift.start}
                {shift.end ? ` – ${shift.end}` : ""}
              </p>
            )}
          </div>
        </div>

        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
          {/* Intro card */}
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

          {/* Category tiles */}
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
                  onClick={() => setCurrentIndex(idx + 1)}
                  className={`w-full flex items-center gap-4 rounded-xl px-4 py-3.5 shadow-sm border text-left transition-all ${
                    done
                      ? "bg-green-50 border-green-300 hover:bg-green-100"
                      : "bg-surface border-border hover:border-primary-300 hover:bg-primary-50/40"
                  }`}
                >
                  {/* Status icon */}
                  {done ? (
                    <CheckCircle2 className="w-8 h-8 text-green-500 shrink-0" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-600 text-sm font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <p
                      className={`font-medium text-sm leading-tight ${
                        done ? "text-green-800" : "text-primary-800"
                      }`}
                    >
                      {c.title || c.name}
                    </p>
                    <p className="text-xs text-muted-dark mt-0.5">
                      {done ? "Completed" : `${qs.length} question${qs.length !== 1 ? "s" : ""}`}
                      {c.amount ? ` · $${Number(c.amount).toFixed(2)}` : ""}
                    </p>
                  </div>

                  <ChevronRight
                    className={`w-4 h-4 shrink-0 ${done ? "text-green-500" : "text-muted-dark"}`}
                  />
                </button>
              );
            })}
          </div>

          {allDone && (
            <Button
              className="w-full py-3 text-base"
              onClick={() => setCurrentIndex(-1)}
            >
              Finish &amp; Submit
            </Button>
          )}
        </div>
      </div>
    );
  }

  // ── Category question screens ──────────────────────────────────────────────
  if (currentIndex > 0 && currentIndex <= categories.length) {
    const category = categories[currentIndex - 1];
    const qs = questionsByCategory[category.id] || [];
    const catAnswers = answers[category.id] || {};

    // Compute blocking requirements in real time so the button reflects state
    const blockingReasons = qs.reduce((acc, q) => {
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
        {/* Sticky header */}
        <div className="bg-surface border-b border-border px-4 sm:px-6 py-4 sticky top-0 z-10">
          <div className="flex items-center gap-3 mb-3">
            <button
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              className="p-2 rounded-lg hover:bg-border transition"
            >
              <ArrowLeft className="w-5 h-5 text-primary-700" />
            </button>
            <div className="flex-1 min-w-0">
              <h1 className="text-base font-semibold text-primary-700 truncate">
                {category.title || category.name}
              </h1>
              {category.description && (
                <p className="text-xs text-muted-dark truncate">
                  {category.description}
                </p>
              )}
            </div>
          </div>
          <ProgressBar current={currentIndex} total={categories.length} />
        </div>

        {/* Questions */}
        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6 space-y-5">
          {qs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center text-muted-dark gap-3">
              <FileText className="w-10 h-10 opacity-30" />
              <p className="text-sm">No questions in this category.</p>
            </div>
          ) : (
            qs.map((q, qi) => {
              const ack = isAcknowledgement(q);
              const answer = catAnswers[q.id];

              return (
                <div
                  key={q.id}
                  className={`rounded-2xl border p-5 shadow-sm ${
                    ack
                      ? "bg-indigo-50/40 border-indigo-200"
                      : "bg-surface border-border"
                  }`}
                >
                  {/* Question header */}
                  <div className="flex items-start gap-3">
                    <span
                      className={`mt-0.5 w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${
                        ack
                          ? "bg-indigo-100 text-indigo-600"
                          : "bg-primary-100 text-primary-600"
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

                  {/* Input — indented to align with text */}
                  <div className="mt-1 pl-9">
                    {q.questionType === TYPE.DESCRIPTIVE && (
                      <DescriptiveInput
                        value={answer}
                        onChange={(v) => handleAnswer(category.id, q.id, v)}
                      />
                    )}

                    {q.questionType === TYPE.NUMERIC && (
                      <NumericInput
                        value={answer}
                        onChange={(v) => handleAnswer(category.id, q.id, v)}
                      />
                    )}

                    {q.questionType === TYPE.SINGLE_SELECT && (
                      <SingleSelectInput
                        options={q.options || []}
                        value={answer}
                        onChange={(v) => handleAnswer(category.id, q.id, v)}
                      />
                    )}

                    {q.questionType === TYPE.MULTI_SELECT && ack && (
                      <AcknowledgementInput
                        options={q.options || []}
                        value={Array.isArray(answer) ? answer : []}
                        onChange={(v) => handleAnswer(category.id, q.id, v)}
                      />
                    )}

                    {q.questionType === TYPE.MULTI_SELECT && !ack && (
                      <MultiSelectInput
                        options={q.options || []}
                        value={Array.isArray(answer) ? answer : []}
                        onChange={(v) => handleAnswer(category.id, q.id, v)}
                        minSelect={q.minSelect || 0}
                      />
                    )}

                    {q.questionType === TYPE.MEDIA_UPLOAD && (
                      <MediaUploadInput
                        value={Array.isArray(answer) ? answer : []}
                        onChange={(v) => handleAnswer(category.id, q.id, v)}
                      />
                    )}
                  </div>
                </div>
              );
            })
          )}

          {/* Live blocking hints — shown before the user even tries to submit */}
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

          {/* Footer */}
          <div className="flex gap-3 pt-2 pb-8">
            <Button
              className="flex-1 py-3 text-base"
              onClick={() => submitCategory(category, qs)}
              disabled={!canSave}
            >
              {isSubmitting ? "Saving…" : "Save & Return"}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // ── Completion screen (currentIndex === -1) ────────────────────────────────
  return (
    <div
      ref={pageTopRef}
      className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center gap-5"
    >
      <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center">
        <CheckCircle2 className="w-10 h-10 text-green-600" />
      </div>
      <div>
        <h2 className="text-2xl font-bold text-primary-700 mb-2">All done!</h2>
        <p className="text-sm text-muted-dark max-w-xs">
          Your responses have been recorded and will be available to your
          supervisor.
        </p>
      </div>
      <div className="flex gap-3 mt-2">
        <Button onClick={() => navigate("/logs")}>View Logs</Button>
        <Button variant="ghost" onClick={() => navigate(-1)}>
          Go to Dashboard
        </Button>
      </div>
    </div>
  );
};

export default EmployeeFillLogs;
