import { useMemo, useState } from 'react';
import { CheckCircle2, Loader2, ListTodo } from 'lucide-react';
import TaskLabelFilter from '../../Tasks/TaskLabelFilter';
import {
  collectTaskLabels,
  filterTasksByLabels,
  filterTasksByWeek,
  formatCompletedAt,
  formatCompletedBy,
} from '../../Tasks/taskFilters';
import useTasks, { TASK_STATUS } from '../../../hooks/useTasks';
import SelectWeek from '../../Schedule/components/SelectWeek';
import { getWeekStartKey } from '../../../utils/dateUtils';

/**
 * Completed tasks with the employee who completed each one, shown full width
 * at the foot of the admin dashboard. Read-only; the Tasks screen owns the
 * rest.
 */
const CompletedTasksSection = () => {
  const { tasks, isLoading } = useTasks();
  const [selectedLabelIds, setSelectedLabelIds] = useState([]);

  // Defaults to this week; future weeks cannot hold completed work, so the
  // picker is capped there.
  const currentWeekKey = getWeekStartKey(new Date());
  const [weekKey, setWeekKey] = useState(currentWeekKey);

  const completedTasks = useMemo(
    () => tasks.filter((task) => task.status === TASK_STATUS.completed),
    [tasks],
  );

  const weekTasks = useMemo(
    () => filterTasksByWeek(completedTasks, weekKey),
    [completedTasks, weekKey],
  );

  const labelOptions = useMemo(() => collectTaskLabels(weekTasks), [weekTasks]);

  const activeLabelIds = useMemo(
    () => selectedLabelIds.filter((id) => labelOptions.some((l) => l.id === id)),
    [selectedLabelIds, labelOptions],
  );

  // Most recently completed first.
  const rows = useMemo(
    () =>
      filterTasksByLabels(weekTasks, activeLabelIds).sort(
        (a, b) => new Date(b.completedAt || 0) - new Date(a.completedAt || 0),
      ),
    [weekTasks, activeLabelIds],
  );

  return (
    <div className="bg-surface border border-border rounded-lg p-8 shadow-sm">
      <div className="flex items-center gap-2 mb-1">
        <CheckCircle2 className="w-5 h-5 text-green-600" />
        <h3 className="text-lg font-semibold text-primary-700">
          Completed Tasks
        </h3>
        {!isLoading && weekTasks.length > 0 && (
          <span className="text-sm text-muted-dark">({weekTasks.length})</span>
        )}
      </div>
      <p className="text-sm text-muted-dark mb-4">
        Tasks employees have marked as done.
      </p>

      <div className="max-w-xs mb-4">
        <SelectWeek
          value={weekKey}
          onChange={setWeekKey}
          maxWeekKey={currentWeekKey}
        />
      </div>

      {labelOptions.length > 0 && (
        <TaskLabelFilter
          labels={labelOptions}
          selectedIds={activeLabelIds}
          onChange={setSelectedLabelIds}
        />
      )}

      {isLoading ? (
        <div className="flex items-center justify-center gap-2 py-12 text-muted-dark">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="text-sm">Loading tasks…</span>
        </div>
      ) : rows.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 gap-2 text-center">
          <ListTodo className="w-8 h-8 text-muted-dark opacity-30" />
          <p className="text-sm text-muted-dark">
            {activeLabelIds.length > 0
              ? 'No completed tasks match these labels in the selected week.'
              : 'No tasks were completed in the selected week.'}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto max-h-96 overflow-y-auto rounded-lg border border-border">
          <table className="w-full text-left border-collapse min-w-[640px]">
            <thead className="sticky top-0 bg-primary-50">
              <tr className="border-b border-border">
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-primary-700">
                  Task
                </th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-primary-700">
                  Labels
                </th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-primary-700">
                  Completed by
                </th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-primary-700 whitespace-nowrap">
                  Completed on
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((task) => (
                <tr
                  key={task.id}
                  className="border-b border-border last:border-0 hover:bg-primary-50/30"
                >
                  <td className="px-4 py-3 align-top">
                    <p className="text-sm font-semibold text-primary-700 leading-snug">
                      {task.title}
                    </p>
                    {task.description ? (
                      <p className="text-xs text-muted-dark mt-0.5 leading-relaxed max-w-md">
                        {task.description}
                      </p>
                    ) : null}
                  </td>
                  <td className="px-4 py-3 align-top">
                    {task.labels?.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {task.labels.map((label) => (
                          <span
                            key={label.id}
                            className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-primary-50 text-primary-700 border border-primary-200 whitespace-nowrap"
                          >
                            {label.title}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-xs text-muted-dark/60">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 align-top">
                    <p className="text-sm text-primary-700">
                      {formatCompletedBy(task) || '—'}
                    </p>
                    {task.completedBy?.email ? (
                      <p className="text-xs text-muted-dark">
                        {task.completedBy.email}
                      </p>
                    ) : null}
                  </td>
                  <td className="px-4 py-3 align-top text-sm text-muted-dark whitespace-nowrap">
                    {formatCompletedAt(task) || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default CompletedTasksSection;
