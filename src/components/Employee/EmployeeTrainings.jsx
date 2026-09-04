import { GraduationCap, Loader2, AlertCircle } from "lucide-react";
import { useSelector } from "react-redux";
import { Card, CardContent } from "../../ui/Card";
import PageHeader from "../../ui/PageHeader";
import useEmployeeTrainings from "../../hooks/useEmployeeTrainings";

/**
 * Read-only screen listing the trainings an admin has assigned to this
 * employee. Assignment happens on the admin's employee detail screen —
 * nothing here creates, edits or removes a training.
 */
const EmployeeTrainings = () => {
  const user = useSelector((state) => state.auth.user);
  const { trainings, isLoading, error } = useEmployeeTrainings(user?.uid);

  return (
    <div className="w-full">
      <PageHeader
        title="My Trainings"
        subtitle="Trainings assigned to you by your administrator"
      />

      {isLoading ? (
        <div className="flex items-center justify-center gap-2 py-20 text-muted-dark">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="text-sm">Loading trainings…</span>
        </div>
      ) : error ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-20 gap-3 text-center">
            <AlertCircle className="w-10 h-10 text-red-400 opacity-70" />
            <p className="font-semibold text-muted-dark">
              Couldn't load your trainings
            </p>
            <p className="text-sm text-muted-dark/60">
              Please refresh the page. If this keeps happening, contact your
              administrator.
            </p>
          </CardContent>
        </Card>
      ) : trainings.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-20 gap-3 text-center">
            <div className="flex items-center justify-center w-16 h-16 rounded-full bg-primary-50">
              <GraduationCap className="w-8 h-8 text-primary-600" />
            </div>
            <p className="font-semibold text-primary-700">
              No trainings assigned yet
            </p>
            <p className="text-sm text-muted-dark/70">
              Trainings assigned to you by your administrator will appear here.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {trainings.map((training) => (
            <Card key={training.id}>
              <CardContent className="p-5 flex flex-col gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex items-center justify-center w-10 h-10 rounded-lg shrink-0 bg-primary-50">
                    <GraduationCap className="w-5 h-5 text-primary-600" />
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
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default EmployeeTrainings;
