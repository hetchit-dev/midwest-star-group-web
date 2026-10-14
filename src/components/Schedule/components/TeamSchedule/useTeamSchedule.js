import { useEffect, useMemo, useState } from 'react';
import moment from 'moment';
import { useSelector, useDispatch } from 'react-redux';
import { formatTime } from './ShiftHelpers';
import useEmployees from '../../../../hooks/useEmployees';
import useEmployeeSchedule from '../../../../hooks/useEmployeeSchedule';
import {
  setDefaultShifts,
  setUpdatedShifts,
} from '../../../../store/scheduleSlice';
import { getDefaultShiftForDay } from '../../helper/getDefaultShiftForDay';
import useShiftLabels from '../../../../hooks/useShiftLabels';
import { getLabelColor } from '../../../../utils/labelColors';

const useTeamSchedule = () => {
  const dispatch = useDispatch();
  const { filteredEmployees } = useEmployees();
  const { fetchEmployeeSchedule } = useEmployeeSchedule();
  const { shiftLabels } = useShiftLabels();

  const [currentDate, setCurrentDate] = useState(new Date());
  const [loadingSchedules, setLoadingSchedules] = useState(false);

  const defaultShiftsByEmployee = useSelector(
    (state) => state.schedule.defaultShiftsByEmployee,
  );
  const updatedShiftsByEmployee = useSelector(
    (state) => state.schedule.updatedShiftsByEmployee,
  );

  const currentWeekStart = useMemo(() => {
    return moment(currentDate).startOf('week').toDate();
  }, [currentDate]);

  // Shifts store a snapshot of each label, so recolouring one in the admin
  // screen would not reach shifts already saved. The catalog's current colour
  // wins where the label still exists; the snapshot covers deleted ones.
  const labelColorsById = useMemo(() => {
    const map = {};
    (shiftLabels || []).forEach((label) => {
      map[label.id] = getLabelColor(label);
    });
    return map;
  }, [shiftLabels]);

  // Fetch schedules for employees not yet in Redux
  useEffect(() => {
    const loadAllSchedules = async () => {
      if (!filteredEmployees || filteredEmployees.length === 0) return;

      const employeesToFetch = filteredEmployees.filter(
        (emp) => !defaultShiftsByEmployee[emp.uid],
      );

      if (employeesToFetch.length === 0) return;

      setLoadingSchedules(true);

      try {
        await Promise.all(
          employeesToFetch.map(async (employee) => {
            try {
              const data = await fetchEmployeeSchedule(employee.uid);
              if (data) {
                dispatch(
                  setDefaultShifts({
                    employeeId: employee.uid,
                    shifts: data.defaultShifts || {},
                  }),
                );
                dispatch(
                  setUpdatedShifts({
                    employeeId: employee.uid,
                    shifts: data.updatedShifts || {},
                  }),
                );
              }
            } catch (err) {
              console.error(
                `Failed to fetch schedule for ${employee.uid}:`,
                err,
              );
            }
          }),
        );
      } finally {
        setLoadingSchedules(false);
      }
    };

    loadAllSchedules();
  }, [filteredEmployees]);

  // Build the 7-day schedule from Redux data
  const weekSchedule = useMemo(() => {
    const schedule = [];

    for (let i = 0; i < 7; i++) {
      const date = moment(currentWeekStart).add(i, 'days');
      const dayName = date.format('dddd');
      const dateStr = date.format('MMM D');
      const dateKey = date.format('YYYY-MM-DD');

      const employees = [];

      if (filteredEmployees) {
        for (const employee of filteredEmployees) {
          const employeeId = employee.uid;
          const defaultShifts = defaultShiftsByEmployee[employeeId] || {};
          const updatedShifts = updatedShiftsByEmployee[employeeId] || {};

          let shiftType = 'default';
          let shiftData = null;

          // 1. Check updated/custom shifts for this specific date
          if (updatedShifts[dateKey] !== undefined) {
            const dayUpdatedShifts = updatedShifts[dateKey];

            if (
              Array.isArray(dayUpdatedShifts) &&
              dayUpdatedShifts.length === 0
            ) {
              continue;
            }

            if (
              Array.isArray(dayUpdatedShifts) &&
              dayUpdatedShifts.length > 0
            ) {
              shiftData = dayUpdatedShifts[0];
              shiftType = shiftData.type === 'custom' ? 'custom' : 'modified';
            }
          }

          // 2. Fall back to default shift for this day of week
          if (!shiftData) {
            const defaultShift = getDefaultShiftForDay(defaultShifts, date.toDate());

            if (defaultShift) {
              if (Array.isArray(defaultShift) && defaultShift.length > 0) {
                shiftData = defaultShift[0];
              } else if (defaultShift.start && defaultShift.end) {
                shiftData = defaultShift;
              }
              shiftType = 'default';
            }
          }

          if (!shiftData) continue;

          employees.push({
            id: employeeId,
            name: `${employee.firstname || ''} ${employee.lastname || ''}`.trim(),
            startTime: formatTime(shiftData.start),
            endTime: formatTime(shiftData.end),
            shiftType,
            labels: (Array.isArray(shiftData.labels) ? shiftData.labels : []).map(
              (label) => ({
                ...label,
                color: labelColorsById[label.id] || getLabelColor(label),
              }),
            ),
          });
        }
      }

      employees.sort((a, b) => {
        const timeA = moment(a.startTime, 'hh:mm A');
        const timeB = moment(b.startTime, 'hh:mm A');
        return timeA.diff(timeB);
      });

      schedule.push({
        date: date.toDate(),
        dayName,
        dateStr,
        employees,
      });
    }

    return schedule;
  }, [
    currentWeekStart,
    filteredEmployees,
    defaultShiftsByEmployee,
    updatedShiftsByEmployee,
    labelColorsById,
  ]);

  // Navigation
  const goToPreviousWeek = () => {
    setCurrentDate(moment(currentDate).subtract(1, 'week').toDate());
  };

  const goToNextWeek = () => {
    setCurrentDate(moment(currentDate).add(1, 'week').toDate());
  };

  const goToCurrentWeek = () => {
    setCurrentDate(new Date());
  };

  const goToDate = (date) => {
    setCurrentDate(date);
  };

  const weekLabel = `${moment(currentWeekStart).format('MMM D')} – ${moment(currentWeekStart).add(6, 'days').format('MMM D, YYYY')}`;

  return {
    weekSchedule,
    weekLabel,
    currentWeekStart,
    loadingSchedules,
    goToPreviousWeek,
    goToNextWeek,
    goToCurrentWeek,
    goToDate,
  };
};

export default useTeamSchedule;
