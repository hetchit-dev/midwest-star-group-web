import { GraduationCap, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../ui/Card';
import useEmployeeTrainings from '../../../hooks/useEmployeeTrainings';

/**
 * Read-only list of the trainings an admin has assigned to this employee.
 * Assignment lives on the admin's employee detail screen — nothing here
 * creates, edits or removes a training.
 */
const TrainingsSection = ({ uid }) => {
  const { trainings, isLoading } = useEmployeeTrainings(uid);

  return (
    <Card className="mb-8">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm">
          <GraduationCap className="w-4 h-4 text-primary-600" />
          My Trainings
          {!isLoading && trainings.length > 0 && (
            <span className="text-xs font-normal text-muted-dark">
              ({trainings.length})
            </span>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        {isLoading ? (
          <div className="flex items-center justify-center gap-2 py-10 text-muted-dark">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span className="text-sm">Loading trainings…</span>
          </div>
        ) : trainings.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 gap-2 text-center">
            <GraduationCap className="w-8 h-8 text-muted-dark opacity-30" />
            <p className="text-sm text-muted-dark">
              No trainings assigned to you yet.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {trainings.map((training) => (
              <div
                key={training.id}
                className="rounded-lg border border-border p-4 bg-background flex flex-col gap-2"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex items-center justify-center w-9 h-9 rounded-lg shrink-0 bg-primary-50">
                    <GraduationCap className="w-4 h-4 text-primary-600" />
                  </div>
                  <p className="font-semibold text-sm text-primary-700 leading-snug">
                    {training.title}
                  </p>
                </div>

                {training.description ? (
                  <p className="text-xs text-muted-dark leading-relaxed">
                    {training.description}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default TrainingsSection;
