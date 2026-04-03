import { CheckCircle2, Clock, CircleAlert } from 'lucide-react';
import { useNavigate } from 'react-router';
import ProgressBar from './ProgressBar';

const icons = {
  success: <CheckCircle2 size={18} className="text-primary-600" />,
  primary: <Clock size={18} className="text-primary-400" />,
  muted: <CircleAlert size={18} className="text-muted-dark" />,
};

const EmployeeSection = ({ title, employees, variant }) => {
  const navigate = useNavigate();

  return (
    <div className="bg-surface border border-border rounded-lg p-8 shadow-sm">
      <h3 className="font-semibold text-primary-700 mb-6 flex items-center gap-2">
        {icons[variant]}
        {title} ({employees.length})
      </h3>

      <div className="space-y-4 max-h-105 overflow-y-auto pr-2">
        {employees.map((emp) => (
          <div
            key={emp.id}
            onClick={() => emp.logId && navigate(`/logs/${emp.logId}`)}
            className={`bg-muted rounded-md p-4 hover:bg-primary-50 transition ${emp.logId ? 'cursor-pointer' : 'cursor-default'}`}
          >
            <p className="font-medium text-primary-700">{emp.name}</p>
            <p className="text-xs text-muted-dark">{emp.position}</p>

            {emp.inspectionProgress !== undefined && (
              <div className="mt-3">
                <ProgressBar value={emp.inspectionProgress} variant={variant} />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default EmployeeSection;
