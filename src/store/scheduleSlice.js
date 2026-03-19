import { createSlice } from '@reduxjs/toolkit';

const scheduleSlice = createSlice({
  name: 'schedule',
  initialState: {
    selectedEmployee: null,
    defaultShiftsByEmployee: {},
    updatedShiftsByEmployee: {},
    events: [],
    pastEvents: [],
  },
  reducers: {
    setSelectedEmployee: (state, action) => {
      state.selectedEmployee = action.payload;
    },
    setDefaultShifts: (state, action) => {
      const { employeeId, shifts } = action.payload;
      state.defaultShiftsByEmployee[employeeId] = shifts;
    },
    setUpdatedShifts: (state, action) => {
      if (!action.payload) return;
      const { employeeId, shifts } = action.payload;
      if (employeeId) {
        state.updatedShiftsByEmployee[employeeId] = shifts || {};
      }
    },
    setEvents: (state, action) => {
      state.events = action.payload;
    },
    setPastEvents: (state, action) => {
      state.pastEvents = action.payload;
    },
  },
});

export const {
  setSelectedEmployee,
  setDefaultShifts,
  setUpdatedShifts,
  setEvents,
  setPastEvents,
} = scheduleSlice.actions;

export default scheduleSlice.reducer;
