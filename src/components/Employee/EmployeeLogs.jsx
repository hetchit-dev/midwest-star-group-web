import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { toDateKey } from '../../utils/dateUtils';
import { TYPE, formatSelectHoursAnswer } from './FillLogs/questionTypes';
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Loader2,
  CheckCircle2,
  Clock,
  FileText,
  AlertCircle,
  Pencil,
} from 'lucide-react';
import { Card, CardContent } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { Popover, PopoverContent, PopoverTrigger } from '../../ui/Popover';
import { Calendar } from '../../ui/Calendar';
import PageHeader from '../../ui/PageHeader';
import { useSelector } from 'react-redux';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  where,
  getFirestore,
} from 'firebase/firestore';
import { app } from '../../../firebase-config';

const db = getFirestore(app);

function parseShiftDateTime(date, timeString) {
  if (!date || !timeString) return null;
  const [y, m, d] = date.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const str = timeString.trim();

  // "9:00 AM", "9 AM", "9:00 am", "9 pm"
  const match12 = str.match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)$/i);
  // "09:00", "17:00"
  const match24 = str.match(/^(\d{1,2}):(\d{2})$/);

  if (match12) {
    let h = parseInt(match12[1], 10);
    const min = match12[2] ? parseInt(match12[2], 10) : 0;
    const mod = match12[3].toUpperCase();
    if (mod === 'PM' && h !== 12) h += 12;
    if (mod === 'AM' && h === 12) h = 0;
    dt.setHours(h, min, 0, 0);
  } else if (match24) {
    dt.setHours(parseInt(match24[1], 10), parseInt(match24[2], 10), 0, 0);
  } else {
    return null;
  }
  return dt;
}

function shiftCanEdit(isViewingToday, shiftStartTime, shiftEndTime) {
  if (!isViewingToday) return false;
  const now = new Date();
  const todayStr = toDateKey(now);

  const start = shiftStartTime ? parseShiftDateTime(todayStr, shiftStartTime) : null;
  let end = shiftEndTime ? parseShiftDateTime(todayStr, shiftEndTime) : null;

  // Overnight shift: end is before start on the same calendar day → push end to next day
  if (start && end && end <= start) {
    end = new Date(end.getTime() + 24 * 60 * 60 * 1000);
  }

  if (start && now < start) return false;
  if (end && now >= end) return false;
  return true;
}

const EmployeeLogs = () => {
  const user = useSelector((state) => state.auth.user);
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mediaByLogId, setMediaByLogId] = useState({});

  useEffect(() => {
    if (!user?.uid) {
      queueMicrotask(() => setLoading(false));
      return;
    }

    queueMicrotask(() => setLoading(true));
    const selectedDateStr = toDateKey(selectedDate);
    let cancelled = false;

    // Primary source: user-daily-logs.
    // Deleting a daily-log doc immediately removes all its categories from this view.
    const q = query(
      collection(db, 'user-daily-logs'),
      where('userId', '==', user.uid),
    );

    const unsubscribe = onSnapshot(
      q,
      async (snapshot) => {
        // Filter to selected date client-side (shift.date is "YYYY-MM-DD")
        const matchingDailyLogs = snapshot.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter((d) => d.shift?.date === selectedDateStr);

        if (matchingDailyLogs.length === 0) {
          if (!cancelled) {
            setLogs([]);
            setLoading(false);
          }
          return;
        }

        // Flatten: one entry per category per daily-log
        const categoryEntries = [];
        for (const daily of matchingDailyLogs) {
          for (const [logId, summary] of Object.entries(daily.logs || {})) {
            categoryEntries.push({ logId, daily, summary });
          }
        }

        // Show immediately with basic data so deletions are reflected at once
        if (!cancelled) {
          const basic = categoryEntries.map(({ logId, daily, summary }) => ({
            id: logId,
            categoryId: summary.category?.id,
            categoryTitle: summary.category?.title || 'Category',
            shiftDate: daily.shift?.date,
            shiftStartTime: daily.shift?.start,
            shiftEndTime: daily.shift?.end || '',
            shiftName: daily.shift?.name || '',
            answered: summary.answered ?? 0,
            total: summary.total ?? 0,
            logs: null,
            createdAt: null,
          }));
          setLogs(basic);
          setLoading(false);
        }

        // Secondary: enrich each entry with Q&A detail + true question count
        try {
          const enriched = await Promise.all(
            categoryEntries.map(async ({ logId, daily, summary }) => {
              let qnaLogs = null;
              let createdAt = null;
              let answered = summary.answered ?? 0;
              let total = summary.total ?? 0;

              // Fetch the individual user-logs doc for Q&A answers
              try {
                const logSnap = await getDoc(doc(db, 'user-logs', logId));
                if (logSnap.exists()) {
                  const d = logSnap.data();
                  qnaLogs = d.logs ?? null;
                  createdAt = d.createdAt ?? null;
                  if (d.answeredCount != null) answered = d.answeredCount;
                  if (d.totalQuestions != null) total = d.totalQuestions;
                }
              } catch {
                /* Q&A unavailable — show summary only */
              }

              // Fetch true question count from questions collection
              const catId = summary.category?.id;
              if (catId) {
                try {
                  const qSnap = await getDocs(
                    query(
                      collection(db, 'questions'),
                      where('categoryId', '==', catId),
                    ),
                  );
                  if (qSnap.size > 0) total = qSnap.size;
                } catch {
                  /* fall back to stored total */
                }
              }

              return {
                id: logId,
                categoryId: catId,
                categoryTitle: summary.category?.title || 'Category',
                shiftDate: daily.shift?.date,
                shiftStartTime: daily.shift?.start,
                shiftEndTime: daily.shift?.end || '',
                shiftName: daily.shift?.name || '',
                answered,
                total,
                logs: qnaLogs,
                createdAt,
              };
            }),
          );

          if (!cancelled) {
            enriched.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
            setLogs(enriched);
          }

          // Fetch media for all log IDs
          const logIds = enriched.map((e) => e.id).filter(Boolean);
          if (logIds.length > 0 && !cancelled) {
            try {
              const mediaSnap = await getDocs(
                query(
                  collection(db, 'media-storage'),
                  where('logId', 'in', logIds),
                ),
              );
              const grouped = {};
              mediaSnap.docs.forEach((d) => {
                const m = { id: d.id, ...d.data() };
                if (!grouped[m.logId]) grouped[m.logId] = [];
                grouped[m.logId].push(m);
              });
              if (!cancelled) setMediaByLogId(grouped);
            } catch (mediaErr) {
              console.error('Error fetching log media:', mediaErr);
            }
          }
        } catch (err) {
          console.error('Error enriching logs:', err);
        }
      },
      (error) => {
        console.error('Error fetching daily logs:', error);
        if (!cancelled) {
          setLogs([]);
          setLoading(false);
        }
      },
    );

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [selectedDate, user?.uid]);

  const isFullyAnswered = (log) => log.total > 0 && log.answered >= log.total;

  const isToday = selectedDate.toDateString() === new Date().toDateString();

  const changeDay = (delta) => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + delta);
    setSelectedDate(d);
  };

  return (
    <div className="min-h-screen bg-background">
      <PageHeader
        title="My Logs"
        subtitle="View your daily task logs and progress"
      />

      {/* Date navigation */}
      <Card className="mb-6">
        <CardContent className="p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Button onClick={() => changeDay(-1)} variant="outline" size="sm">
                <ChevronLeft className="w-4 h-4" />
              </Button>

              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="gap-2 min-w-max">
                    <CalendarDays className="w-4 h-4" />
                    {selectedDate.toLocaleDateString('en-US', {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={(date) => date && setSelectedDate(date)}
                  />
                </PopoverContent>
              </Popover>

              <Button onClick={() => changeDay(1)} variant="outline" size="sm">
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>

            <div className="flex items-center gap-2">
              {isToday && (
                <span className="text-xs text-green-600 font-medium bg-green-50 px-3 py-1 rounded-full border border-green-200">
                  Today
                </span>
              )}
              {!isToday && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedDate(new Date())}
                  className="text-xs"
                >
                  Go to today
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary row */}
      {!loading && logs.length > 0 && (
        <div className="flex items-center gap-3 mb-4 text-sm text-muted-dark">
          <span className="font-medium text-primary-700">
            {logs.length} categor{logs.length !== 1 ? 'ies' : 'y'} logged
          </span>
          <span>·</span>
          <span>{logs.filter(isFullyAnswered).length} fully completed</span>
        </div>
      )}

      {/* Logs list */}
      {loading ? (
        <div className="flex items-center justify-center gap-2 py-20 text-muted-dark">
          <Loader2 className="w-5 h-5 animate-spin" />
          Loading logs…
        </div>
      ) : logs.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Clock className="w-12 h-12 text-muted-dark opacity-20 mx-auto mb-4" />
            <p className="text-muted-dark font-medium">No logs for this date</p>
            <p className="text-sm text-muted-dark/60 mt-1">
              Your task logs will appear here once you submit a shift log.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {logs.map((log) => {
            const done = isFullyAnswered(log);
            const pct =
              log.total > 0 ? Math.round((log.answered / log.total) * 100) : 0;
            const submittedAt = log.createdAt
              ? new Date(log.createdAt).toLocaleTimeString('en-US', {
                  hour: 'numeric',
                  minute: '2-digit',
                })
              : null;

            return (
              <Card
                key={log.id}
                className={`border transition-shadow ${
                  done
                    ? 'border-green-200 bg-green-50'
                    : 'border-border bg-surface'
                }`}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-4">
                    {/* Status icon */}
                    <div className="pt-0.5 shrink-0">
                      {done ? (
                        <CheckCircle2 className="w-5 h-5 text-green-600" />
                      ) : log.total === 0 ? (
                        <AlertCircle className="w-5 h-5 text-gray-400" />
                      ) : (
                        <Clock className="w-5 h-5 text-yellow-500" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      {/* Category title */}
                      <p
                        className={`font-semibold truncate ${done ? 'text-green-800' : 'text-primary-700'}`}
                      >
                        {log.categoryTitle || 'Log'}
                      </p>

                      {/* Shift + time */}
                      <div className="flex flex-wrap gap-x-3 mt-0.5 text-xs text-muted-dark">
                        {log.shiftDate && <span>Shift: {log.shiftDate}</span>}
                        {log.shiftStartTime && (
                          <span>Start: {log.shiftStartTime}</span>
                        )}
                        {submittedAt && <span>Submitted: {submittedAt}</span>}
                      </div>

                      {/* Progress bar */}
                      {log.total > 0 && (
                        <div className="mt-2">
                          <div className="flex items-center justify-between text-xs text-muted-dark mb-1">
                            <span>
                              {log.answered}/{log.total} questions answered
                            </span>
                            <span>{pct}%</span>
                          </div>
                          <div className="w-full h-1.5 rounded-full bg-border overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${done ? 'bg-green-500' : 'bg-primary-400'}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      )}

                      {/* Q&A answers */}
                      {log.logs && (
                        <div className="mt-3 space-y-2">
                          {Object.values(log.logs)
                            .sort(
                              (a, b) =>
                                (a.question?.priority ?? 0) -
                                (b.question?.priority ?? 0),
                            )
                            .map((entry) => {
                              const ans = entry.answer;
                              const isMedia = entry.questionType === TYPE.MEDIA_UPLOAD;
                              const logMedia = mediaByLogId[log.id] || [];

                              if (isMedia) {
                                const images = logMedia.filter((m) =>
                                  m.fileType?.startsWith('image/'),
                                );
                                const files = logMedia.filter(
                                  (m) => !m.fileType?.startsWith('image/'),
                                );
                                return (
                                  <div
                                    key={entry.question?.id}
                                    className="mt-1"
                                  >
                                    <div className="flex items-center gap-1.5 text-xs mb-1.5">
                                      <FileText className="w-3 h-3 shrink-0 text-muted-dark" />
                                      <span className="text-muted-dark font-medium">
                                        {entry.question?.title}:
                                      </span>
                                    </div>
                                    {logMedia.length === 0 ? (
                                      <span className="text-xs text-muted-dark italic ml-4">
                                        No media uploaded
                                      </span>
                                    ) : (
                                      <div className="ml-4 space-y-1.5">
                                        {images.length > 0 && (
                                          <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
                                            {images.map((m) => (
                                              <a
                                                key={m.id}
                                                href={m.downloadUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="group relative block aspect-square rounded-lg overflow-hidden border border-border bg-muted"
                                              >
                                                <img
                                                  src={m.downloadUrl}
                                                  alt={m.fileName}
                                                  className="w-full h-full object-cover transition-transform group-hover:scale-105"
                                                />
                                                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                                              </a>
                                            ))}
                                          </div>
                                        )}
                                        {files.map((m) => (
                                          <a
                                            key={m.id}
                                            href={m.downloadUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-2 px-2 py-1.5 rounded-lg bg-primary-50 border border-primary-200 text-xs text-primary-700 hover:bg-primary-100 transition-colors"
                                          >
                                            <FileText className="w-3 h-3 shrink-0" />
                                            <span className="truncate">
                                              {m.fileName}
                                            </span>
                                          </a>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                );
                              }

                              const hoursAnswer = formatSelectHoursAnswer(
                                entry.questionType,
                                ans,
                              );
                              const hasAnswer =
                                hoursAnswer !== null
                                  ? hoursAnswer !== ''
                                  : Array.isArray(ans)
                                    ? ans.length > 0
                                    : ans !== undefined &&
                                      ans !== null &&
                                      String(ans).trim() !== '';
                              const displayAnswer =
                                hoursAnswer !== null
                                  ? hoursAnswer
                                  : Array.isArray(ans)
                                    ? ans.join(', ')
                                    : String(ans ?? '');

                              return (
                                <div
                                  key={entry.question?.id}
                                  className="flex items-start gap-2 text-xs"
                                >
                                  <FileText className="w-3 h-3 shrink-0 mt-0.5 text-muted-dark" />
                                  <span className="text-muted-dark font-medium shrink-0">
                                    {entry.question?.title}:
                                  </span>
                                  <span
                                    className={
                                      hasAnswer
                                        ? 'text-primary-800'
                                        : 'text-muted-dark italic'
                                    }
                                  >
                                    {hasAnswer ? displayAnswer : 'Not answered'}
                                  </span>
                                </div>
                              );
                            })}
                        </div>
                      )}
                    </div>

                    {/* Status badge */}
                    <span
                      className={`shrink-0 text-xs font-medium px-2 py-1 rounded-full ${
                        done
                          ? 'bg-green-600 text-white'
                          : 'bg-yellow-100 text-yellow-700'
                      }`}
                    >
                      {done ? 'Done' : `${pct}%`}
                    </span>
                  </div>

                  {/* Edit button — only while shift is ongoing */}
                  {shiftCanEdit(isToday, log.shiftStartTime, log.shiftEndTime) && (
                    <div className="mt-3 pt-3 border-t border-border flex justify-end">
                      <button
                        onClick={() => {
                          const params = new URLSearchParams();
                          if (log.shiftDate)
                            params.set('shiftDate', log.shiftDate);
                          if (log.shiftStartTime)
                            params.set('shiftStartTime', log.shiftStartTime);
                          if (log.shiftEndTime)
                            params.set('shiftEndTime', log.shiftEndTime);
                          if (log.shiftName)
                            params.set('shiftName', log.shiftName);
                          if (log.categoryId)
                            params.set('categoryId', log.categoryId);
                          navigate(`/fill-logs?${params.toString()}`);
                        }}
                        className="flex items-center gap-1.5 text-xs font-medium text-primary-600 hover:text-primary-800 transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Edit Answers
                      </button>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default EmployeeLogs;
