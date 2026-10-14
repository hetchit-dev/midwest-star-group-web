import { useEffect, useMemo, useState } from 'react';
import useFirebase from './useFirebase';

const useEmployees = () => {
  const { collections, queries, buildWhere, queryDataInCollection } =
    useFirebase();

  const [employees, setEmployees] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchEmployeeData = async (isVerified = false) => {
    setIsLoading(true);

    try {
      const data = await queryDataInCollection(
        collections.users,
        buildWhere('role', queries.equalTo, 'user'),
      );

      if (data) {
        // Soft-deleted employees are kept in Firestore but never listed.
        const active = data.filter((emp) => emp.deleted !== true);

        let sorted = active.sort((a, b) =>
          a.firstname.localeCompare(b.firstname),
        );

        if (isVerified) {
          sorted = sorted.filter((emp) => emp.isVerified);
        }
        console.log('loadEmployees in useEmployees', sorted);
        setEmployees(sorted);
      }
    } catch (err) {
      console.error(err);
      setEmployees([]);
    }

    setIsLoading(false);
  };

  useEffect(() => {
    const loadEmployees = async () => {
      await fetchEmployeeData(true);
    };

    loadEmployees();
  }, []);

  // 🔥 Derived filtered list (NO setState needed)
  const filteredEmployees = useMemo(() => {
    if (!search) return employees;

    return employees.filter((employee) => {
      const fullName = `${employee.firstname} ${employee.lastname}`;
      return fullName.toLowerCase().includes(search.toLowerCase());
    });
  }, [employees, search]);

  return {
    employees,
    filteredEmployees,
    search,
    setSearch,
    isLoading,
    fetchEmployeeData,
  };
};

export default useEmployees;
