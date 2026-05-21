import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { Button } from "../../ui/Button";
import PageHeader from "../../ui/PageHeader";
import useFirebase from "../../hooks/useFirebase";
import { useSelector } from "react-redux";

const EmployeeFillLogs = () => {
  const user = useSelector((state) => state.auth.user);
  const {
    collections,
    buildWhere,
    queries,
    queryDataInCollection,
    addDataInCollection,
    updateDataInCollection,
  } = useFirebase();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [questionsByCategory, setQuestionsByCategory] = useState({});
  const [shift, setShift] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [dailyLogId, setDailyLogId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const load = async () => {
      const cats = await queryDataInCollection(collections.categories);
      setCategories(cats || []);

      // Try to determine shift from params or latest daily log
      const shiftDate = searchParams.get("shiftDate");
      const shiftStartTime = searchParams.get("shiftStartTime");

      if (shiftDate && shiftStartTime) {
        setShift({ date: shiftDate, start: shiftStartTime });
      } else {
        // fallback: try to find latest userDailyLogs
        const daily = await queryDataInCollection(
          collections.userDailyLogs,
          buildWhere("userId", queries.equalTo, user.uid),
        );
        if (daily?.length) {
          const latest = daily.sort(
            (a, b) => (b.timestamp || 0) - (a.timestamp || 0),
          )[0];
          setShift(latest.shift || null);
          setDailyLogId(latest.id);
        }
      }

      // load questions per category
      const map = {};
      for (const c of cats || []) {
        const qs = await queryDataInCollection(
          collections.questions,
          buildWhere("categoryId", queries.equalTo, c.id),
        );
        map[c.id] = qs || [];
      }
      setQuestionsByCategory(map);
    };
    load();
  }, [user?.uid]);

  const startFlow = () => {
    setCurrentIndex(1);
    setAnswers({});
  };

  const handleAnswer = (categoryId, qId, value) => {
    setAnswers((prev) => ({
      ...prev,
      [categoryId]: {
        ...(prev[categoryId] || {}),
        [qId]: value,
      },
    }));
  };

  const submitCategory = async (category, categoryQuestions) => {
    setIsSubmitting(true);
    try {
      const catAnswers = answers[category.id] || {};
      const logs = {};
      let answeredCount = 0;
      for (const q of categoryQuestions) {
        const a = catAnswers[q.id];
        logs[q.id] = {
          question: { id: q.id, title: q.title },
          questionType: q.questionType,
          answer: a || (q.questionType === 4 ? [] : ""),
        };
        if (
          a !== undefined &&
          a !== null &&
          (Array.isArray(a) ? a.length > 0 : String(a).trim() !== "")
        )
          answeredCount += 1;
      }

      // create userLogs doc
      const userLogDoc = {
        userId: user.uid,
        userName: `${user.firstName || ""} ${user.lastName || ""}`.trim(),
        shiftDate: shift?.date || "",
        shiftStartTime: shift?.start || "",
        categoryId: category.id,
        categoryTitle: category.title || category.name,
        logs,
        createdAt: Date.now(),
      };

      const newLogId = await addDataInCollection(
        collections.userLogs,
        userLogDoc,
      );

      // create or update daily log
      const existing = await queryDataInCollection(
        collections.userDailyLogs,
        buildWhere("userId", queries.equalTo, user.uid),
        buildWhere("shift.date", queries.equalTo, shift?.date || ""),
        buildWhere("shift.start", queries.equalTo, shift?.start || ""),
      );

      const summary = {
        category: { id: category.id, title: category.title },
        total: categoryQuestions.length,
        answered: answeredCount,
        amount: category.amount || 0,
      };

      if (existing?.length) {
        const daily = existing[0];
        const updatedLogs = { ...(daily.logs || {}) };
        updatedLogs[newLogId] = summary;
        await updateDataInCollection(collections.userDailyLogs, daily.id, {
          ...daily,
          logs: updatedLogs,
        });
        setDailyLogId(daily.id);
      } else {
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
            startTimestamp: shift?.startTimestamp || "",
          },
          logs: { [newLogId]: summary },
        };
        const id = await addDataInCollection(collections.userDailyLogs, dl);
        setDailyLogId(id);
      }

      // move to next category
      setCurrentIndex((i) => i + 1);
    } catch (err) {
      console.error("submitCategory error", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!shift) {
    return (
      <div className="min-h-screen bg-background">
        <PageHeader title="Start Shift Logs" subtitle="No shift selected" />
        <div className="p-6">No shift data available for logging.</div>
      </div>
    );
  }

  if (currentIndex === 0) {
    return (
      <div className="min-h-screen bg-background">
        <PageHeader
          title="Start Shift Logs"
          subtitle={`Shift: ${shift.name || ""} ${shift.start || ""} - ${shift.end || ""}`}
        />
        <div className="p-6">
          <p className="mb-4">
            You'll be prompted to complete each category for this shift.
          </p>
          <div className="space-y-2">
            {categories.map((c) => (
              <div key={c.id} className="p-3 border rounded-md">
                <div className="font-semibold">{c.title || c.name}</div>
                <div className="text-sm text-muted-dark">
                  {c.description || ""}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6">
            <Button onClick={startFlow}>Start</Button>
            <Button
              variant="ghost"
              className="ml-2"
              onClick={() => navigate(-1)}
            >
              Cancel
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (currentIndex > 0 && currentIndex <= categories.length) {
    const category = categories[currentIndex - 1];
    const qs = questionsByCategory[category.id] || [];

    return (
      <div className="min-h-screen bg-background">
        <PageHeader
          title={`Category: ${category.title || category.name}`}
          subtitle={`Question ${currentIndex} of ${categories.length}`}
        />
        <div className="p-6">
          {qs.length === 0 && (
            <p className="text-muted-dark">No questions in this category.</p>
          )}
          <div className="space-y-4">
            {qs.map((q) => (
              <div key={q.id} className="p-3 border rounded-md">
                <div className="font-medium mb-2">{q.title}</div>
                {q.questionType === 1 && (
                  <input
                    value={answers[category.id]?.[q.id] || ""}
                    onChange={(e) =>
                      handleAnswer(category.id, q.id, e.target.value)
                    }
                    className="w-full p-2 border rounded"
                  />
                )}
                {q.questionType === 2 && (
                  <textarea
                    value={answers[category.id]?.[q.id] || ""}
                    onChange={(e) =>
                      handleAnswer(category.id, q.id, e.target.value)
                    }
                    className="w-full p-2 border rounded"
                  />
                )}
                {q.questionType === 3 && q.options && (
                  <div className="space-y-2">
                    {q.options.map((opt) => (
                      <label key={opt} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name={`q-${q.id}`}
                          value={opt}
                          checked={answers[category.id]?.[q.id] === opt}
                          onChange={(e) =>
                            handleAnswer(category.id, q.id, e.target.value)
                          }
                        />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="mt-6">
            <Button
              onClick={() => submitCategory(category, qs)}
              disabled={isSubmitting}
            >
              {currentIndex === categories.length ? "Finish" : "Next"}
            </Button>
            <Button
              variant="ghost"
              className="ml-2"
              onClick={() => navigate(-1)}
            >
              Cancel
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // finished all categories
  return (
    <div className="min-h-screen bg-background">
      <PageHeader
        title="All Done"
        subtitle="You've completed the shift questionnaires"
      />
      <div className="p-6">
        <p className="mb-4">
          Thanks — your responses have been recorded and will be available to
          your supervisor.
        </p>
        <Button onClick={() => navigate("/logs")}>View Logs</Button>
      </div>
    </div>
  );
};

export default EmployeeFillLogs;
