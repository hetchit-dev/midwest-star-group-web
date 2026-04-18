import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router';
import { Search, Users, ChevronRight } from 'lucide-react';
import { colors } from '../../constants/colors';
import useFirebase from '../../hooks/useFirebase';

const Employees = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  const { collections, getAllDataFromCollection } = useFirebase();

  useEffect(() => {
    const load = async () => {
      setLoading(true);

      // Fetch all users and all wallet docs in parallel
      const [allUsers, walletData] = await Promise.all([
        getAllDataFromCollection(collections.users),
        getAllDataFromCollection(collections.userWallet),
      ]);

      // Exclude admins client-side — this captures all employees regardless
      // of whether their role field is 'user', missing, or has another value
      const empData = (allUsers || []).filter((u) => u.role !== 'admin');

      // Build uid → balance lookup from user-wallet
      const balanceByUid = {};
      for (const w of walletData || []) {
        if (w.userId) balanceByUid[w.userId] = w.amount ?? 0;
      }

      // Attach balance to each employee using emp.uid (Firebase Auth UID)
      const withBalance = empData
        .map((emp) => {
          const uid = emp.uid || emp.id;
          return { ...emp, computedBalance: balanceByUid[uid] ?? 0 };
        })
        .sort((a, b) => (a.firstname || '').localeCompare(b.firstname || ''));

      setEmployees(withBalance);
      setLoading(false);
    };
    load();
  }, []);

  const filteredEmployees = useMemo(() => {
    if (!searchQuery) return employees;
    const q = searchQuery.toLowerCase();
    return employees.filter(
      (emp) =>
        `${emp.firstname} ${emp.lastname}`.toLowerCase().includes(q) ||
        (emp.email || '').toLowerCase().includes(q) ||
        (emp.position || '').toLowerCase().includes(q),
    );
  }, [employees, searchQuery]);

  return (
    <div className="p-3 sm:p-4 md:p-6 lg:p-8 w-full">
      {/* Header */}
      <div className="mb-6 flex items-center gap-3">
        <div className="p-2 rounded-lg" style={{ backgroundColor: colors.tealBackground }}>
          <Users className="w-6 h-6" style={{ color: colors.primary }} />
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold" style={{ color: colors.primary }}>
            Employees
          </h1>
          <p className="text-sm" style={{ color: colors.slateGrayMedium }}>
            Manage employee accounts and settings
          </p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative mb-6">
        <Search
          className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5"
          style={{ color: colors.slateGrayMedium }}
        />
        <input
          type="text"
          placeholder="Search employees by name, email, or position..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-3 rounded-lg border outline-none transition-colors"
          style={{
            borderColor: colors.slateGrayLight,
            backgroundColor: colors.white,
            color: colors.black,
          }}
          onFocus={(e) => (e.target.style.borderColor = colors.primary)}
          onBlur={(e) => (e.target.style.borderColor = colors.slateGrayLight)}
        />
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex justify-center py-20">
          <div
            className="w-7 h-7 border-2 border-t-transparent rounded-full animate-spin"
            style={{ borderColor: colors.secondary }}
          />
        </div>
      ) : filteredEmployees.length === 0 ? (
        <div
          className="p-12 rounded-lg text-center"
          style={{ backgroundColor: colors.white }}
        >
          <Users
            className="w-16 h-16 mx-auto mb-4"
            style={{ color: colors.slateGrayLight }}
          />
          <h3 className="text-lg font-medium mb-2" style={{ color: colors.slateGrayDark }}>
            No employees found
          </h3>
          <p className="text-sm" style={{ color: colors.slateGrayMedium }}>
            {searchQuery
              ? 'Try adjusting your search criteria'
              : 'No employees registered yet'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredEmployees.map((employee) => (
            <button
              key={employee.id}
              onClick={() => navigate(`/employees/${employee.id}`)}
              className="p-4 rounded-lg transition-all hover:shadow-lg text-left w-full"
              style={{
                backgroundColor: colors.white,
                border: `1px solid ${colors.slateGrayLight}`,
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.borderColor = colors.primary)
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.borderColor = colors.slateGrayLight)
              }
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1 min-w-0">
                  <h3
                    className="font-semibold text-lg mb-1 truncate"
                    style={{ color: colors.primary }}
                  >
                    {employee.firstname} {employee.lastname}
                  </h3>
                  <p className="text-sm mb-1 truncate" style={{ color: colors.slateGrayMedium }}>
                    {employee.email}
                  </p>
                  {employee.position && (
                    <p className="text-sm truncate" style={{ color: colors.slateGrayMedium }}>
                      {employee.position}
                    </p>
                  )}
                </div>
                <ChevronRight
                  className="w-5 h-5 flex-shrink-0 ml-2"
                  style={{ color: colors.slateGrayMedium }}
                />
              </div>

              <div
                className="flex items-center justify-between pt-3"
                style={{ borderTop: `1px solid ${colors.slateGrayLight}` }}
              >
                <span
                  className="text-xs px-2 py-1 rounded-full font-medium"
                  style={
                    employee.isVerified
                      ? { backgroundColor: colors.successBackground, color: colors.success }
                      : { backgroundColor: colors.errorBackground, color: colors.error }
                  }
                >
                  {employee.isVerified ? 'Active' : 'Not Activated'}
                </span>
                <div className="text-right">
                  <p className="text-xs" style={{ color: colors.slateGrayMedium }}>
                    Balance
                  </p>
                  <p className="font-semibold" style={{ color: colors.primary }}>
                    ${employee.computedBalance.toFixed(2)}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default Employees;
