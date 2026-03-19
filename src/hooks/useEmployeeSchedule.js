import { useState } from 'react';
import useFirebase from './useFirebase';

const useEmployeeSchedule = () => {
  const {
    collections,
    queries,
    buildWhere,
    addDataInCollection,
    queryDataInCollection,
    updateDataInCollection,
  } = useFirebase();
  const [isLoading, setIsLoading] = useState(true);

  const fetchEmployeeSchedule = async (employeeId) => {
    const scheduleData = await queryDataInCollection(
      collections.userSchedule,
      buildWhere('employeeId', queries.equalTo, employeeId),
    );
    console.log('useemployeeSchedule', scheduleData);
    if (scheduleData.length) {
      return scheduleData[0];
    }
    return undefined;
  };

  const fetchEmployeePastSchedule = async (employeeId, months, year) => {
    const scheduleData = await queryDataInCollection(
      collections.userPastSchedule,
      buildWhere('employeeId', queries.equalTo, employeeId),
      buildWhere('year', queries.equalTo, year),
      buildWhere('month', queries.in, months),
    );
    return scheduleData;
  };

  const addUpdateDefaultSchedule = async (employeeId, data) => {
    try {
      const scheduleData = await fetchEmployeeSchedule(employeeId);
      if (scheduleData) {
        await updateDataInCollection(
          collections.userSchedule,
          scheduleData.id,
          {
            // ...scheduleData,
            defaultShifts: data,
          },
        );
      } else {
        await addDataInCollection(collections.userSchedule, {
          employeeId,
          defaultShifts: data,
        });
      }
      return true;
    } catch (err) {
      console.log('Error: addQuestion', err);
      return false;
    }
  };

  const addUpdateEmployeeSchedule = async (employeeId, data) => {
    try {
      const scheduleData = await fetchEmployeeSchedule(employeeId);
      if (scheduleData) {
        await updateDataInCollection(
          collections.userSchedule,
          scheduleData.id,
          {
            ...scheduleData,
            updatedShifts: data,
          },
        );
      } else {
        await addDataInCollection(collections.userSchedule, {
          employeeId,
          updatedShifts: data,
        });
      }
      return true;
    } catch (err) {
      console.log('Error: addQuestion', err);
      return false;
    }
  };

  return {
    isLoading,
    fetchEmployeeSchedule,
    fetchEmployeePastSchedule,
    addUpdateDefaultSchedule,
    addUpdateEmployeeSchedule,
  };
};

export default useEmployeeSchedule;
