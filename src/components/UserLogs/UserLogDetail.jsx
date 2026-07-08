import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router';
import { toDateKey } from '../../utils/dateUtils';
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  XCircle,
  DollarSign,
  CalendarDays,
  User,
  Loader2,
  FileIcon,
} from 'lucide-react';
import useFirebase from '../../hooks/useFirebase';
import { TYPE, formatSelectHoursAnswer } from '../Employee/FillLogs/questionTypes';

const UserLogDetail = () => {
  const navigate = useNavigate();
  const { logId } = useParams();
  const {
    collections,
    buildWhere,
    queryDataInCollection,
    queryDataInCollectionById,
  } = useFirebase();

  const [dailyLog, setDailyLog] = useState(null);
  const [categoryLogs, setCategoryLogs] = useState([]);
  const [mediaByLogId, setMediaByLogId] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!logId) return;

    const fetchDetail = async () => {
      setLoading(true);
      try {
        // Fetch the daily log document
        const doc = await queryDataInCollectionById(
          collections.userDailyLogs,
          logId,
        );
        if (!doc) {
          setLoading(false);
          return;
        }
        setDailyLog(doc);

        // For each key in logs map, fetch the user-logs doc to get Q&A
        const logEntries = doc.logs ? Object.entries(doc.logs) : [];
        const resolved = await Promise.all(
          logEntries.map(async ([key, summary]) => {
            let userLog = null;
            try {
              userLog = await queryDataInCollectionById(
                collections.userLogs,
                key,
              );
            } catch {
              // not a user-logs doc ID — fall back to summary only
            }
            return { key, summary, userLog };
          }),
        );
        setCategoryLogs(resolved);

        // Fetch media for all user-log IDs in this daily log
        const logKeys = resolved.map((r) => r.key).filter(Boolean);
        if (logKeys.length > 0) {
          const mediaData = await queryDataInCollection(
            collections.mediaStorage,
            buildWhere('logId', 'in', logKeys),
          );
          const grouped = {};
          for (const m of mediaData) {
            if (!grouped[m.logId]) grouped[m.logId] = [];
            grouped[m.logId].push(m);
          }
          setMediaByLogId(grouped);
        }
      } catch (err) {
        console.error('UserLogDetail fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDetail();
  }, [logId]); // eslint-disable-line react-hooks/exhaustive-deps

  const formatDateString = (dateStr) => {
    if (!dateStr) return '';
    const [year, month, day] = dateStr.split('-').map(Number);
    return new Date(year, month - 1, day).toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-20 text-muted-dark">
        <Loader2 size={20} className="animate-spin" />
        Loading log details...
      </div>
    );
  }

  if (!dailyLog) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <p className="text-lg text-muted-dark">Log not found</p>
        <button
          onClick={() => navigate(-1)}
          className="mt-4 px-4 py-2 rounded-md bg-primary-700 text-white text-sm hover:bg-primary-600 transition-colors"
        >
          Go Back
        </button>
      </div>
    );
  }

  const loggedAt = categoryLogs.reduce((max, { userLog }) => {
    const t = userLog?.createdAt || 0;
    return t > max ? t : max;
  }, 0);

  const totalCategoryCount = dailyLog.totalCategories
    ? parseInt(dailyLog.totalCategories, 10)
    : null;
  const completedCategoryCount = categoryLogs.filter(
    ({ summary }) =>
      summary.answered !== undefined &&
      summary.total !== undefined &&
      summary.answered >= summary.total,
  ).length;
  const allCategoriesCompleted =
    totalCategoryCount !== null &&
    totalCategoryCount > 0 &&
    completedCategoryCount === totalCategoryCount;
  const displayTotalCount = totalCategoryCount ?? categoryLogs.length;
  const isCompleted = allCategoriesCompleted;
  const isToday = dailyLog.date === toDateKey(new Date());
  const isInProgressPast = !isToday && !allCategoriesCompleted;
  const calculatedEarnings = categoryLogs.reduce((sum, { summary }) => {
    const catFullyAnswered =
      summary.answered !== undefined &&
      summary.total !== undefined &&
      summary.answered >= summary.total;
    const catEarning =
      !isInProgressPast && (catFullyAnswered || isToday)
        ? summary.amount || 0
        : 0;
    return sum + catEarning;
  }, 0);
  const totalEarnings = isInProgressPast
    ? 0
    : dailyLog.paymentAmount || calculatedEarnings;

  return (
    <div className="space-y-6">
      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1 text-sm text-primary-700 hover:text-primary-500 transition-colors"
      >
        <ArrowLeft size={16} />
        Back
      </button>

      {/* Banner */}
      <div
        className={`rounded-lg border-2 p-6 ${
          isCompleted
            ? 'border-primary-500 bg-primary-50'
            : 'border-primary-300 bg-muted'
        }`}
      >
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex-1">
            <h1 className="text-2xl font-semibold text-primary-700 mb-1">
              {dailyLog.userName || 'Unknown Employee'}
            </h1>
            <div className="flex items-center gap-2 mb-2">
              <DollarSign size={16} className="text-primary-500" />
              <p className="text-sm font-medium text-primary-700">
                {isCompleted
                  ? `Earned $${totalEarnings.toFixed(2)} by completing all categories`
                  : `Earned $${totalEarnings.toFixed(2)} from ${completedCategoryCount} of ${displayTotalCount} categories`}
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-dark">
              <CalendarDays size={14} />
              <span>{formatDateString(dailyLog.date)}</span>
            </div>
          </div>

          <div
            className={`px-6 py-3 rounded-lg text-center ${
              isCompleted ? 'bg-primary-500' : 'bg-primary-300'
            } text-white`}
          >
            <p className="text-3xl font-bold">${totalEarnings.toFixed(2)}</p>
            <p className="text-xs opacity-90">Total Earnings</p>
          </div>
        </div>
      </div>

      {/* Metadata */}
      <div className="bg-surface border border-border rounded-lg p-4 shadow-sm flex flex-wrap gap-6 text-sm">
        <div className="flex items-center gap-2">
          <User size={14} className="text-muted-dark" />
          <span className="text-muted-dark">Employee</span>
          <span className="font-medium text-primary-700">
            {dailyLog.userName}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <CalendarDays size={14} className="text-muted-dark" />
          <span className="text-muted-dark">Logged on</span>
          <span className="font-medium text-primary-700">
            {formatDateString(dailyLog.date)}
            {loggedAt > 0 &&
              ` at ${new Date(loggedAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}`}
          </span>
        </div>
      </div>

      {/* Category Overview */}
      <div className="bg-surface border border-border rounded-lg shadow-sm">
        <div className="px-6 py-4 border-b border-border">
          <h3 className="font-semibold text-primary-700">
            Category Completion Overview
          </h3>
        </div>
        <div className="p-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-lg bg-primary-50 text-center">
            <p className="text-2xl font-bold text-primary-600 mb-1">
              {completedCategoryCount}
            </p>
            <p className="text-sm text-muted-dark">Completed</p>
          </div>
          <div className="p-4 rounded-lg bg-muted text-center">
            <p className="text-2xl font-bold text-primary-700 mb-1">
              {displayTotalCount - completedCategoryCount}
            </p>
            <p className="text-sm text-muted-dark">Incomplete</p>
          </div>
          <div className="p-4 rounded-lg bg-muted text-center">
            <p className="text-2xl font-bold text-primary-700 mb-1">
              {displayTotalCount}
            </p>
            <p className="text-sm text-muted-dark">Total Categories</p>
          </div>
        </div>
      </div>

      {/* Categories & Responses */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-primary-700">
          Categories &amp; Responses
        </h2>

        {categoryLogs.length === 0 && (
          <p className="text-muted-dark text-sm">No category data available.</p>
        )}

        {categoryLogs.map(({ key, summary, userLog }) => {
          const isFullyAnswered =
            summary.answered !== undefined &&
            summary.total !== undefined &&
            summary.answered >= summary.total;

          const statusColor = isFullyAnswered
            ? 'border-primary-500'
            : 'border-primary-300';

          const statusIcon = isFullyAnswered ? (
            <CheckCircle2 size={16} className="text-primary-500" />
          ) : summary.answered > 0 ? (
            <Circle size={16} className="text-primary-400" />
          ) : (
            <XCircle size={16} className="text-muted-dark" />
          );

          const statusLabel = isFullyAnswered
            ? 'Completed'
            : summary.answered > 0
              ? 'Incomplete'
              : 'Not Started';

          // Build Q&A list from user-logs if available
          const qaEntries = userLog?.logs
            ? Object.entries(userLog.logs).map(([qId, entry]) => {
                const questionType = entry.question?.questionType;
                const hoursAnswer = formatSelectHoursAnswer(questionType, entry.answer);
                return {
                  id: qId,
                  question: entry.question?.title || qId,
                  questionType,
                  answer:
                    hoursAnswer !== null
                      ? hoursAnswer
                      : Array.isArray(entry.answer)
                        ? entry.answer.join(', ')
                        : entry.answer || '',
                };
              })
            : [];

          const categoryMedia = mediaByLogId[key] || [];

          return (
            <div
              key={key}
              className={`bg-surface border-2 rounded-lg shadow-sm overflow-hidden ${statusColor}`}
            >
              {/* Category header */}
              <div className="bg-muted px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {statusIcon}
                  <h4 className="font-semibold text-primary-700">
                    {summary.category?.title || 'Category'}
                  </h4>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-muted-dark">
                    {summary.answered ?? 0}/{summary.total ?? 0} answered
                  </span>
                  <span
                    className={`text-xs px-3 py-1 rounded-full font-medium text-white ${
                      isFullyAnswered ? 'bg-primary-500' : 'bg-primary-300'
                    }`}
                  >
                    {statusLabel}
                  </span>
                </div>
              </div>

              {/* Earnings row */}
              <div className="px-6 py-3 border-b border-border flex items-center gap-2 text-sm">
                <DollarSign size={14} className="text-primary-500" />
                <span className="text-muted-dark">Earned:</span>
                <span className="font-semibold text-primary-700">
                  $
                  {(isInProgressPast
                    ? 0
                    : isFullyAnswered || isToday
                      ? summary.amount || 0
                      : 0
                  ).toFixed(2)}
                </span>
              </div>

              {/* Q&A */}
              {qaEntries.length > 0 && (
                <div className="p-6 space-y-3">
                  {qaEntries.map((qa) => {
                    const isMediaQuestion = qa.questionType === TYPE.MEDIA_UPLOAD;
                    const hasAnswer =
                      !isMediaQuestion && qa.answer && qa.answer.trim() !== '';

                    return (
                      <div
                        key={qa.id}
                        className={`p-4 rounded-lg border-l-4 ${
                          hasAnswer ||
                          (isMediaQuestion && categoryMedia.length > 0)
                            ? 'bg-primary-50 border-primary-400'
                            : 'bg-muted border-border'
                        }`}
                      >
                        <p className="text-sm font-medium text-primary-700 mb-2">
                          {qa.question}
                        </p>
                        {isMediaQuestion ? (
                          categoryMedia.length > 0 ? (
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                              {categoryMedia.map((media) => {
                                const isImage =
                                  media.fileType?.startsWith('image/');
                                const isVideo =
                                  media.fileType?.startsWith('video/');
                                if (isImage) {
                                  return (
                                    <a
                                      key={media.id}
                                      href={media.downloadUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="group relative block aspect-square rounded-lg overflow-hidden border border-border bg-muted"
                                    >
                                      <img
                                        src={media.downloadUrl}
                                        alt={media.fileName}
                                        className="w-full h-full object-cover transition-transform group-hover:scale-105"
                                      />
                                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                                    </a>
                                  );
                                }
                                if (isVideo) {
                                  return (
                                    <div
                                      key={media.id}
                                      className="aspect-square rounded-lg overflow-hidden border border-border bg-muted"
                                    >
                                      <video
                                        src={media.downloadUrl}
                                        className="w-full h-full object-cover"
                                        controls
                                      />
                                    </div>
                                  );
                                }
                                return (
                                  <a
                                    key={media.id}
                                    href={media.downloadUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex flex-col items-center justify-center gap-2 aspect-square rounded-lg border border-border bg-muted hover:bg-primary-50 transition-colors p-3 text-center"
                                  >
                                    <FileIcon
                                      size={24}
                                      className="text-primary-500"
                                    />
                                    <span className="text-xs text-muted-dark truncate w-full text-center">
                                      {media.fileName}
                                    </span>
                                  </a>
                                );
                              })}
                            </div>
                          ) : (
                            <p className="text-sm text-muted-dark italic">
                              No media uploaded
                            </p>
                          )
                        ) : (
                          <p
                            className={`text-sm ${hasAnswer ? 'text-primary-600' : 'text-muted-dark italic'}`}
                          >
                            {hasAnswer ? qa.answer : 'Not answered'}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default UserLogDetail;
