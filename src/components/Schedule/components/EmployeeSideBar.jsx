import { Loader2, Search } from 'lucide-react';

const EmployeeSideBar = ({
  filteredEmployees,
  selectedEmployee,
  setSelectedEmployee,
  search,
  setSearch,
  isLoading,
}) => {
  if (isLoading) {
    return (
      <div className="w-full lg:w-72 bg-surface border border-border rounded-lg p-6 shadow-sm">
        <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted-dark">
          <Loader2 className="w-4 h-4 animate-spin" />
          Loading employees...
        </div>
      </div>
    );
  }
  return (
    <div className="w-full lg:w-72 bg-surface border border-border rounded-lg p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-primary-700 mb-4">Employees</h2>

      <div className="relative mb-6">
        <Search className="absolute left-3 top-3 w-4 h-4 text-muted-dark" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search employees..."
          className="w-full pl-10 pr-3 py-2 border border-border rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
      </div>

      <div
        data-tour="schedule-employee-list"
        className="space-y-2 max-h-[75vh] overflow-y-auto"
      >
        {filteredEmployees?.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <Search className="w-8 h-8 text-muted-dark opacity-40 mb-2" />
            <p className="text-sm font-medium text-primary-700">No employees found</p>
            <p className="text-xs text-muted-dark mt-1">
              No results for &ldquo;{search}&rdquo;
            </p>
          </div>
        ) : (
          filteredEmployees?.map((emp) => (
            <button
              key={emp.id}
              onClick={() => setSelectedEmployee(emp)}
              className={`w-full text-left p-3 rounded-md transition ${
                selectedEmployee?.id === emp.id
                  ? 'bg-primary-50 border-l-4 border-primary-500'
                  : 'bg-muted hover:bg-primary-50'
              }`}
            >
              <p className="font-medium text-primary-700">
                {emp.firstname} {emp.lastname}
              </p>
              <p className="text-xs text-muted-dark">{emp.email}</p>
            </button>
          ))
        )}
      </div>
    </div>
  );
};

export default EmployeeSideBar;
