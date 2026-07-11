import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { CheckCircle2, ClipboardList, Clock } from 'lucide-react';
import { Button } from '../../ui/Button';
import useFirebase from '../../hooks/useFirebase';
import { useSelector } from 'react-redux';
import { storage } from '../../../firebase-config';
import {
  ref as storageRef,
  uploadBytes,
  getDownloadURL,
} from 'firebase/storage';
import { TYPE, isAcknowledgement } from './FillLogs/questionTypes';
import CategoryHub from './FillLogs/CategoryHub';
import CategoryForm from './FillLogs/CategoryForm';

function parseShiftStart(date, timeString) {
  if (!date || !timeString) return null;
  const [y, m, d] = date.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const str = timeString.trim();
  if (str.includes(' ')) {
    const [time, modifier] = str.split(' ');
    let [hours, minutes] = time.split(':').map(Number);
    const mod = modifier.toUpperCase();
    if (mod === 'PM' && hours !== 12) hours += 12;
    if (mod === 'AM' && hours === 12) hours = 0;
    dt.setHours(hours, minutes, 0, 0);
  } else if (str.includes(':')) {
    const [hours, minutes] = str.split(':').map(Number);
    dt.setHours(hours, minutes, 0, 0);
  }
  return dt;
}

function formatCountdown(ms) {
  const totalMinutes = Math.ceil(ms / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours > 0 && minutes > 0) return `${hours}h ${minutes}m`;
  if (hours > 0) return `${hours} hour${hours !== 1 ? 's' : ''}`;
  return `${minutes} minute${minutes !== 1 ? 's' : ''}`;
}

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
    deleteDataFromCollection,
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
  const categoryToLogIdRef = useRef({}); // { [categoryId]: logId } for edit mode
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const cats = await queryDataInCollection(collections.userCategories);
      setCategories(cats || []);

      const shiftDate = searchParams.get('shiftDate');
      const shiftStartTime = searchParams.get('shiftStartTime');
      const shiftEndTime = searchParams.get('shiftEndTime') || '';
      const shiftName = searchParams.get('shiftName') || '';
      const shiftDuration = searchParams.get('shiftDuration') || '';

      let resolvedDaily = null;

      if (shiftDate && shiftStartTime) {
        setShift({
          date: shiftDate,
          start: shiftStartTime,
          end: shiftEndTime,
          name: shiftName,
          duration: shiftDuration,
        });

        const allDailyLogs = await queryDataInCollection(
          collections.userDailyLogs,
          buildWhere('userId', queries.equalTo, user.uid),
        );
        const matchingDaily = (allDailyLogs || []).find(
          (d) =>
            d.shift?.date === shiftDate && d.shift?.start === shiftStartTime,
        );
        if (matchingDaily) {
          resolvedDaily = matchingDaily;
          dailyLogIdRef.current = matchingDaily.id;
          const alreadyDone = new Set(
            Object.values(matchingDaily.logs || {})
              .filter(
                (entry) => entry.total > 0 && entry.answered >= entry.total,
              )
              .map((entry) => entry.category?.id)
              .filter(Boolean),
          );
          if (alreadyDone.size > 0) setCompletedIds(alreadyDone);

          // Pre-load existing answers + build categoryId → logId map for edit mode
          const catToLog = {};
          const preAnswers = {};
          await Promise.all(
            Object.entries(matchingDaily.logs || {}).map(
              async ([logId, entry]) => {
                const catId = entry.category?.id;
                if (!catId) return;
                catToLog[catId] = logId;
                try {
                  const logDoc = await queryDataInCollectionById(
                    collections.userLogs,
                    logId,
                  );
                  if (logDoc?.logs) {
                    preAnswers[catId] = {};
                    // Fetch stored media URLs so images are visible when editing
                    const mediaItems = await queryDataInCollection(
                      collections.mediaStorage,
                      buildWhere('logId', queries.equalTo, logId),
                    );
                    const mediaByFileName = {};
                    for (const m of mediaItems || []) {
                      mediaByFileName[m.fileName] = m;
                    }
                    for (const [qId, qEntry] of Object.entries(logDoc.logs)) {
                      preAnswers[catId][qId] =
                        qEntry.questionType === TYPE.MEDIA_UPLOAD &&
                        Array.isArray(qEntry.answer)
                          ? qEntry.answer.map((name) => {
                              const media = mediaByFileName[name];
                              const isImage =
                                media?.fileType?.startsWith('image/');
                              return {
                                id: `init-${name}`,
                                name,
                                url: isImage
                                  ? media?.downloadUrl || null
                                  : null,
                                type: media?.fileType || '',
                                file: null,
                              };
                            })
                          : qEntry.answer;
                    }
                  }
                } catch {
                  /* skip */
                }
              },
            ),
          );
          categoryToLogIdRef.current = catToLog;
          if (Object.keys(preAnswers).length > 0) setAnswers(preAnswers);
        }
      } else {
        const allDailyLogs = await queryDataInCollection(
          collections.userDailyLogs,
          buildWhere('userId', queries.equalTo, user.uid),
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
              .filter(
                (entry) => entry.total > 0 && entry.answered >= entry.total,
              )
              .map((entry) => entry.category?.id)
              .filter(Boolean),
          );
          if (alreadyDone.size > 0) setCompletedIds(alreadyDone);

          const catToLog = {};
          const preAnswers = {};
          await Promise.all(
            Object.entries(latest.logs || {}).map(async ([logId, entry]) => {
              const catId = entry.category?.id;
              if (!catId) return;
              catToLog[catId] = logId;
              try {
                const logDoc = await queryDataInCollectionById(
                  collections.userLogs,
                  logId,
                );
                if (logDoc?.logs) {
                  preAnswers[catId] = {};
                  // Fetch stored media URLs so images are visible when editing
                  const mediaItems = await queryDataInCollection(
                    collections.mediaStorage,
                    buildWhere('logId', queries.equalTo, logId),
                  );
                  const mediaByFileName = {};
                  for (const m of mediaItems || []) {
                    mediaByFileName[m.fileName] = m;
                  }
                  for (const [qId, qEntry] of Object.entries(logDoc.logs)) {
                    preAnswers[catId][qId] =
                      qEntry.questionType === TYPE.MEDIA_UPLOAD &&
                      Array.isArray(qEntry.answer)
                        ? qEntry.answer.map((name) => {
                            const media = mediaByFileName[name];
                            const isImage =
                              media?.fileType?.startsWith('image/');
                            return {
                              id: `init-${name}`,
                              name,
                              url: isImage ? media?.downloadUrl || null : null,
                              type: media?.fileType || '',
                              file: null,
                            };
                          })
                        : qEntry.answer;
                  }
                }
              } catch {
                /* skip */
              }
            }),
          );
          categoryToLogIdRef.current = catToLog;
          if (Object.keys(preAnswers).length > 0) setAnswers(preAnswers);
        }
      }

      const map = {};
      for (const c of cats || []) {
        const qs = await queryDataInCollection(
          collections.userQuestions,
          buildWhere('categoryId', queries.equalTo, c.id),
        );
        map[c.id] = (qs || []).sort(
          (a, b) => (a.priority ?? 0) - (b.priority ?? 0),
        );
      }
      setQuestionsByCategory(map);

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
              buildWhere('dailyLogId', queries.equalTo, resolvedDaily.id),
            );
            if (!existing?.length) {
              await addDataInCollection(collections.userEarnings, {
                userId: user.uid,
                amount: earnedAmt,
                date: new Date().toISOString(),
                description: 'Earned',
                shiftDate: resolvedDaily.shift?.date || null,
                shiftName: resolvedDaily.shift?.name || null,
                dailyLogId: resolvedDaily.id,
              });
            }
          }
        } catch (backfillErr) {
          console.error('earnings backfill error', backfillErr);
        }
      }

      setLoading(false);
    };
    load();
  }, [user?.uid]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    pageTopRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentIndex]);

  // Auto-navigate to a specific category when arriving from the Edit button in logs
  const autoNavDoneRef = useRef(false);
  useEffect(() => {
    if (autoNavDoneRef.current || loading || categories.length === 0) return;
    const categoryId = searchParams.get('categoryId');
    if (!categoryId) return;
    const idx = categories.findIndex((c) => c.id === categoryId);
    const hasQuestions = (questionsByCategory[categoryId] || []).length > 0;
    if (idx >= 0 && hasQuestions) {
      autoNavDoneRef.current = true;
      setCurrentIndex(idx + 1);
    }
  }, [loading, categories, questionsByCategory]);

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
          return `Please acknowledge all ${total} item${total !== 1 ? 's' : ''} under "${q.title}" before continuing.`;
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
    return '';
  };

  const creditWalletIfNeeded = async (currentDailyLogId, totalEarned) => {
    if (!currentDailyLogId || totalEarned < 0) return;
    try {
      const daily = await queryDataInCollectionById(
        collections.userDailyLogs,
        currentDailyLogId,
      );
      if (!daily) return;

      const alreadyPaid = daily.paymentRecorded;
      const amountToRecord = alreadyPaid
        ? (daily.paymentAmount ?? totalEarned)
        : totalEarned;

      if (!alreadyPaid) {
        const walletResults = await queryDataInCollection(
          collections.userWallet,
          buildWhere('userId', queries.equalTo, user.uid),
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

      const existingEarnings = await queryDataInCollection(
        collections.userEarnings,
        buildWhere('dailyLogId', queries.equalTo, currentDailyLogId),
      );
      if (!existingEarnings?.length) {
        await addDataInCollection(collections.userEarnings, {
          userId: user.uid,
          amount: amountToRecord,
          date: new Date().toISOString(),
          description: 'Earned',
          shiftDate: daily.shift?.date || null,
          shiftName: daily.shift?.name || null,
          dailyLogId: currentDailyLogId,
        });
      }

      if (!alreadyPaid) {
        await updateDataInCollection(
          collections.userDailyLogs,
          currentDailyLogId,
          {
            ...daily,
            paymentRecorded: true,
            paymentAmount: totalEarned,
          },
        );
      }
    } catch (err) {
      console.error('creditWalletIfNeeded error', err);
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
        const isMediaUpload = q.questionType === TYPE.MEDIA_UPLOAD;
        // For media upload, store just filenames (File objects can't go to Firestore)
        const storedAnswer = isMediaUpload
          ? Array.isArray(a)
            ? a.map((i) => (typeof i === 'string' ? i : i?.name || ''))
            : []
          : (a ??
            ([TYPE.MULTI_SELECT, TYPE.MULTI_SELECT_HOURS].includes(
              q.questionType,
            )
              ? []
              : ''));
        const isEmpty =
          storedAnswer === undefined ||
          storedAnswer === null ||
          (Array.isArray(storedAnswer)
            ? storedAnswer.length === 0
            : String(storedAnswer).trim() === '');
        logs[q.id] = {
          question: { id: q.id, title: q.title },
          questionType: q.questionType,
          answer: storedAnswer,
        };
        if (!isEmpty) answeredCount += 1;
      }

      const userLogDoc = {
        userId: user.uid,
        userName: `${user.firstName || ''} ${user.lastName || ''}`.trim(),
        shiftDate: shift?.date || '',
        shiftStartTime: shift?.start || '',
        categoryId: category.id,
        categoryTitle: category.title || category.name,
        logs,
        answeredCount,
        totalQuestions: categoryQuestions.length,
        createdAt: Date.now(),
      };

      // Edit mode: update existing doc; new submission: create one
      const existingLogId = categoryToLogIdRef.current[category.id] ?? null;
      let resolvedLogId;
      if (existingLogId) {
        await updateDataInCollection(
          collections.userLogs,
          existingLogId,
          userLogDoc,
        );
        resolvedLogId = existingLogId;
      } else {
        resolvedLogId = await addDataInCollection(
          collections.userLogs,
          userLogDoc,
        );
      }

      // In edit mode, remove media-storage docs for files the employee deleted
      if (existingLogId) {
        const currentFileNames = new Set(
          categoryQuestions
            .filter((q) => q.questionType === TYPE.MEDIA_UPLOAD)
            .flatMap((q) => {
              const items = Array.isArray(catAnswers[q.id])
                ? catAnswers[q.id]
                : [];
              return items.map((i) =>
                typeof i === 'string' ? i : i?.name || '',
              );
            }),
        );
        const oldMedia = await queryDataInCollection(
          collections.mediaStorage,
          buildWhere('logId', queries.equalTo, existingLogId),
        );
        for (const m of oldMedia || []) {
          if (!currentFileNames.has(m.fileName)) {
            await deleteDataFromCollection(collections.mediaStorage, m.id);
          }
        }
      }

      // Upload any new files (items that have a real File object)
      for (const q of categoryQuestions) {
        if (q.questionType !== TYPE.MEDIA_UPLOAD) continue;
        const items = Array.isArray(catAnswers[q.id]) ? catAnswers[q.id] : [];
        for (const item of items) {
          if (!item?.file) continue;
          try {
            const fileRef = storageRef(
              storage,
              `user-media/${user.uid}/${resolvedLogId}/${item.id}-${item.name}`,
            );
            const snapshot = await uploadBytes(fileRef, item.file);
            const downloadUrl = await getDownloadURL(snapshot.ref);
            await addDataInCollection(collections.mediaStorage, {
              logId: resolvedLogId,
              userId: user.uid,
              questionId: q.id,
              fileName: item.name,
              fileType: item.type,
              downloadUrl,
              createdAt: Date.now(),
            });
          } catch (uploadErr) {
            console.error('Media upload error:', uploadErr);
          }
        }
      }

      const summary = {
        category: { id: category.id, title: category.title },
        total: categoryQuestions.length,
        answered: answeredCount,
        amount: category.amount || 0,
      };

      let resolvedDailyLogId = dailyLogIdRef.current;

      if (resolvedDailyLogId) {
        const daily = await queryDataInCollectionById(
          collections.userDailyLogs,
          resolvedDailyLogId,
        );
        if (daily) {
          const updatedLogs = {
            ...(daily.logs || {}),
            [resolvedLogId]: summary,
          };
          const mergedShift = {
            date: shift?.date || daily.shift?.date || '',
            start: shift?.start || daily.shift?.start || '',
            end: shift?.end || daily.shift?.end || '',
            name: shift?.name || daily.shift?.name || '',
            duration: shift?.duration || daily.shift?.duration || '',
          };
          await updateDataInCollection(
            collections.userDailyLogs,
            resolvedDailyLogId,
            {
              ...daily,
              shift: mergedShift,
              logs: updatedLogs,
            },
          );
          dailyLogIdRef.current = resolvedDailyLogId;
        } else {
          resolvedDailyLogId = null;
        }
      }

      if (!resolvedDailyLogId) {
        const dl = {
          userId: user.uid,
          userName: `${user.firstName || ''} ${user.lastName || ''}`.trim(),
          timestamp: Date.now(),
          date: shift?.date || new Date().toISOString().slice(0, 10),
          totalCategories: categories.filter(
            (c) => (questionsByCategory[c.id] || []).length > 0,
          ).length,
          paymentRecorded: false,
          shift: {
            date: shift?.date || '',
            start: shift?.start || '',
            end: shift?.end || '',
            name: shift?.name || '',
            duration: shift?.duration || '',
          },
          logs: { [resolvedLogId]: summary },
        };
        const id = await addDataInCollection(collections.userDailyLogs, dl);
        resolvedDailyLogId = id;
        dailyLogIdRef.current = id;
      }

      const fullyAnswered =
        categoryQuestions.length > 0 &&
        answeredCount >= categoryQuestions.length;
      const newCompletedIds = fullyAnswered
        ? new Set([...completedIds, category.id])
        : completedIds;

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

      categoryToLogIdRef.current = {
        ...categoryToLogIdRef.current,
        [category.id]: resolvedLogId,
      };
      setCompletedIds(newCompletedIds);
      setCurrentIndex(0);
    } catch (err) {
      console.error('submitCategory error', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-2 text-muted-dark">
        <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
        <span className="text-sm">Loading inspection...</span>
      </div>
    );
  }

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

  const shiftStart = parseShiftStart(shift?.date, shift?.start);
  if (shiftStart && shiftStart > new Date()) {
    const msUntilStart = shiftStart - new Date();
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center gap-4">
        <div className="w-20 h-20 rounded-full bg-primary-50 border-2 border-primary-200 flex items-center justify-center">
          <Clock className="w-9 h-9 text-primary-500" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-primary-700">
            Your shift hasn't started yet
          </h2>
          <p className="text-sm text-muted-dark mt-2 max-w-xs">
            {shift.name ? `"${shift.name}" starts` : 'Your shift starts'} at{' '}
            <span className="font-semibold text-primary-700">
              {shift.start}
            </span>
            . Come back in{' '}
            <span className="font-semibold text-primary-700">
              {formatCountdown(msUntilStart)}
            </span>
            .
          </p>
        </div>
        <Button variant="ghost" onClick={() => navigate(-1)}>
          Go back
        </Button>
      </div>
    );
  }

  const fillableCategories = categories.filter(
    (c) => (questionsByCategory[c.id] || []).length > 0,
  );

  if (currentIndex === 0) {
    return (
      <CategoryHub
        pageTopRef={pageTopRef}
        shift={shift}
        categories={categories}
        questionsByCategory={questionsByCategory}
        completedIds={completedIds}
        onSelectCategory={(categoryId) => {
          const idx = categories.findIndex((c) => c.id === categoryId);
          if (idx >= 0) setCurrentIndex(idx + 1);
        }}
        onFinish={() => setCurrentIndex(-1)}
        onBack={() => navigate(-1)}
      />
    );
  }

  if (currentIndex > 0 && currentIndex <= categories.length) {
    const category = categories[currentIndex - 1];
    const qs = questionsByCategory[category.id] || [];
    const fillableIndex = fillableCategories.findIndex(
      (c) => c.id === category.id,
    );
    return (
      <CategoryForm
        pageTopRef={pageTopRef}
        category={category}
        questions={qs}
        catAnswers={answers[category.id] || {}}
        onAnswer={(qId, value) => handleAnswer(category.id, qId, value)}
        onSave={() => submitCategory(category, qs)}
        onBack={() => setCurrentIndex(0)}
        isSubmitting={isSubmitting}
        currentIndex={fillableIndex >= 0 ? fillableIndex + 1 : 1}
        totalCategories={fillableCategories.length}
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
          Your responses have been recorded and will be available to your
          supervisor.
        </p>
      </div>
      <div className="flex gap-3 mt-2">
        <Button onClick={() => navigate('/logs')}>View Logs</Button>
        <Button variant="ghost" onClick={() => navigate(-1)}>
          Go to Dashboard
        </Button>
      </div>
    </div>
  );
};

export default EmployeeFillLogs;
