import { ListTodo, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../ui/Card';
import useTasks from '../../../hooks/useTasks';

/**
 * Read-only list of the shared tasks, shown to every employee on their
 * dashboard. The Tasks admin screen owns the create/update/delete side.
 */
const TaskList = () => {
  const { tasks, isLoading } = useTasks();

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm">
          <ListTodo className="w-4 h-4 text-primary-600" />
          Tasks
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        {isLoading ? (
          <div className="flex items-center justify-center gap-2 py-10 text-muted-dark">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span className="text-sm">Loading tasks…</span>
          </div>
        ) : tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 gap-2 text-center">
            <ListTodo className="w-8 h-8 text-muted-dark opacity-30" />
            <p className="text-sm text-muted-dark">No tasks right now.</p>
          </div>
        ) : (
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {tasks.map((task) => (
              <div
                key={task.id}
                className="rounded-lg border border-border p-3 bg-background"
              >
                <p className="text-sm font-semibold text-primary-700 leading-snug">
                  {task.title}
                </p>

                {task.description ? (
                  <p className="text-xs text-muted-dark mt-1 leading-relaxed">
                    {task.description}
                  </p>
                ) : null}

                {task.labels?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {task.labels.map((label) => (
                      <span
                        key={label.id}
                        className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-primary-50 text-primary-700 border border-primary-200"
                      >
                        {label.title}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default TaskList;
