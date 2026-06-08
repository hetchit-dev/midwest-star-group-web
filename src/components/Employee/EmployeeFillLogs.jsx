import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { CheckCircle2, ClipboardList } from "lucide-react";
import { Button } from "../../ui/Button";
import useFirebase from "../../hooks/useFirebase";
import { useSelector } from "react-redux";
import { TYPE, isAcknowledgement } from "./FillLogs/questionTypes";
import CategoryHub from "./FillLogs/CategoryHub";
import CategoryForm from "./FillLogs/CategoryForm";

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

      let resolvedDaily = null;

      if (shiftDate && shiftStartTime) {
        setShift({
          date:     shiftDate,
          start:    shiftStartTime,
          end:      shiftEndTime,
          name:     shiftName,
          duration: shiftDuration,
        });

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
        map[c.id] = (qs || []).sort((a, b) => (a.priority ?? 0) - (b.priority ?? 0));
      }
      setQuestionsByCategory(map);

      if (resolvedDaily?.paymentRecorded && resolvedDaily.id) {
        try {
          const fillable = (cats || []).filter((c) => (map[c.id] || []).length > 0);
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

  useEffect(() => {
    pageTopRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [currentIndex]);

  const handleAnswer = (categoryId, qId, value) => {
    setAnswers((prev) => ({
      ...prev,
      [categoryId]: { ...(prev[categoryId] || {}), [qId]: value },
    }));
  };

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

  const creditWalletIfNeeded = async (currentDailyLogId, totalEarned) => {
    if (!currentDailyLogId || totalEarned < 0) return;
    try {
      const daily = await queryDataInCollectionById(collections.userDailyLogs, currentDailyLogId);
      if (!daily) return;

      const alreadyPaid = daily.paymentRecorded;
      const amountToRecord = alreadyPaid ? daily.paymentAmount ?? totalEarned : totalEarned;

      if (!alreadyPaid) {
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
          await addDataInCollection(collections.userWallet, { userId: user.uid, amount: totalEarned });
        }
      }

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
        await updateDataInCollection(collections.userDailyLogs, currentDailyLogId, {
          ...daily,
          paymentRecorded: true,
          paymentAmount: totalEarned,
        });
      }
    } catch (err) {
      console.error("creditWalletIfNeeded error", err);
    }
  };

  const submitCategory = async (category, categoryQuestions) => {
    if (validateCategory(category, categoryQuestions)) return;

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
            (q.questionType === TYPE.MULTI_SELECT || q.questionType === TYPE.MEDIA_UPLOAD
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
        answeredCount,
        totalQuestions: categoryQuestions.length,
        createdAt: Date.now(),
      };

      const newLogId = await addDataInCollection(collections.userLogs, userLogDoc);

      const summary = {
        category: { id: category.id, title: category.title },
        total: categoryQuestions.length,
        answered: answeredCount,
        amount: category.amount || 0,
      };

      let resolvedDailyLogId = dailyLogIdRef.current;

      if (resolvedDailyLogId) {
        const daily = await queryDataInCollectionById(collections.userDailyLogs, resolvedDailyLogId);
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
          dailyLogIdRef.current = resolvedDailyLogId;
        } else {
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
            date:     shift?.date     || "",
            start:    shift?.start    || "",
            end:      shift?.end      || "",
            name:     shift?.name     || "",
            duration: shift?.duration || "",
          },
          logs: { [newLogId]: summary },
        };
        const id = await addDataInCollection(collections.userDailyLogs, dl);
        resolvedDailyLogId = id;
        dailyLogIdRef.current = id;
      }

      const newCompletedIds = new Set([...completedIds, category.id]);

      const fillableCategories = categories.filter(
        (c) => (questionsByCategory[c.id] || []).length > 0,
      );
      const allCategoriesDone =
        fillableCategories.length > 0 &&
        fillableCategories.every((c) => newCompletedIds.has(c.id));

      if (allCategoriesDone) {
        const totalEarned = fillableCategories.reduce(
          (sum, c) => sum + (Number(c.amount) || 0),
          0,
        );
        await creditWalletIfNeeded(resolvedDailyLogId, totalEarned);
      }

      setCompletedIds(newCompletedIds);
      setCurrentIndex(0);
    } catch (err) {
      console.error("submitCategory error", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!shift) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center gap-4">
        <ClipboardList className="w-14 h-14 text-muted-dark opacity-40" />
        <h2 className="text-xl font-semibold text-primary-700">No shift selected</h2>
        <p className="text-sm text-muted-dark max-w-xs">
          Please start a shift from the dashboard before filling shift logs.
        </p>
        <Button variant="ghost" onClick={() => navigate(-1)}>
          Go back
        </Button>
      </div>
    );
  }

  if (currentIndex === 0) {
    return (
      <CategoryHub
        pageTopRef={pageTopRef}
        shift={shift}
        categories={categories}
        questionsByCategory={questionsByCategory}
        completedIds={completedIds}
        onSelectCategory={(idx) => setCurrentIndex(idx + 1)}
        onFinish={() => setCurrentIndex(-1)}
        onBack={() => navigate(-1)}
      />
    );
  }

  if (currentIndex > 0 && currentIndex <= categories.length) {
    const category = categories[currentIndex - 1];
    const qs = questionsByCategory[category.id] || [];
    return (
      <CategoryForm
        pageTopRef={pageTopRef}
        category={category}
        questions={qs}
        catAnswers={answers[category.id] || {}}
        onAnswer={(qId, value) => handleAnswer(category.id, qId, value)}
        onSave={() => submitCategory(category, qs)}
        onBack={() => setCurrentIndex((i) => Math.max(0, i - 1))}
        isSubmitting={isSubmitting}
        currentIndex={currentIndex}
        totalCategories={categories.length}
      />
    );
  }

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
          Your responses have been recorded and will be available to your supervisor.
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
