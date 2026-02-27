import { Search } from 'lucide-react';
import React from 'react';

const EmployeeSideBar = ({
  employees,
  selectedEmployee,
  setSelectedEmployee,
  searchTerm,
  setSearchTerm,
}) => {
  return (
    <div className="w-full lg:w-72 bg-surface border border-border rounded-lg p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-primary-700 mb-4">Employees</h2>

      <div className="relative mb-6">
        <Search className="absolute left-3 top-3 w-4 h-4 text-muted-dark" />
        <input
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search employees..."
          className="w-full pl-10 pr-3 py-2 border border-border rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
      </div>

      <div className="space-y-2 max-h-[60vh] overflow-y-auto">
        {employees.map((emp) => (
          <button
            key={emp.id}
            onClick={() => setSelectedEmployee(emp)}
            className={`w-full text-left p-3 rounded-md transition ${
              selectedEmployee?.id === emp.id
                ? 'bg-primary-50 border-l-4 border-primary-500'
                : 'bg-muted hover:bg-primary-50'
            }`}
          >
            <p className="font-medium text-primary-700">{emp.name}</p>
            <p className="text-xs text-muted-dark">{emp.position}</p>
          </button>
        ))}
      </div>
    </div>
  );
};

export default EmployeeSideBar;
