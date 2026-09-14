import { CheckCircle2, Clock, CircleAlert } from 'lucide-react';
import { useNavigate } from 'react-router';
import ProgressBar from './ProgressBar';

// The three inspection groups, stacked one after another inside one card.
const GROUPS = [
  {
    key: 'completed',
    title: 'Completed',
    variant: 'success',
    Icon: CheckCircle2,
    iconClass: 'text-primary-600',
  },
  {
    key: 'started',
    title: 'In Progress',
    variant: 'primary',
    Icon: Clock,
    iconClass: 'text-primary-400',
  },
  {
    key: 'notStarted',
    title: 'Not Started',
    variant: 'muted',
    Icon: CircleAlert,
    iconClass: 'text-muted-dark',
  },
];

const EmployeeStatusCard = ({ stats }) => {
  const navigate = useNavigate();

  return (
    <div className="bg-surface border border-border rounded-lg p-8 shadow-sm h-full flex flex-col">
      <h3 className="text-lg font-semibold text-primary-700 mb-1">
        Employee Status
      </h3>
      <p className="text-sm text-muted-dark mb-6">
        Where each employee stands on today's inspection.
      </p>

      <div className="space-y-6 flex-1 max-h-[28rem] overflow-y-auto pr-2">
        {GROUPS.map((group) => {
          // A capitalized local reads as a component to JSX, and the lint
          // config only exempts capitalized variables — not parameters.
          const Icon = group.Icon;
          const employees = stats[group.key] ?? [];

          return (
            <div key={group.key}>
              <h4 className="font-semibold text-primary-700 mb-3 flex items-center gap-2">
                <Icon size={18} className={group.iconClass} />
                {group.title} ({employees.length})
              </h4>

              {employees.length === 0 ? (
                <p className="text-xs text-muted-dark/70">
                  No employees in this group.
                </p>
              ) : (
                <div className="space-y-3">
                  {employees.map((emp) => (
                    <div
                      key={emp.id}
                      onClick={() => emp.logId && navigate(`/logs/${emp.logId}`)}
                      className={`bg-muted rounded-md p-4 hover:bg-primary-50 transition ${
                        emp.logId ? 'cursor-pointer' : 'cursor-default'
                      }`}
                    >
                      <p className="font-medium text-primary-700">{emp.name}</p>
                      <p className="text-xs text-muted-dark">{emp.position}</p>

                      {emp.inspectionProgress !== undefined && (
                        <div className="mt-3">
                          <ProgressBar
                            value={emp.inspectionProgress}
                            variant={group.variant}
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default EmployeeStatusCard;
