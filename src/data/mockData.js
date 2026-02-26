export const mockEmployees = [
  {
    id: '1',
    name: 'John Martinez',
    email: 'john.martinez@towcompany.com',
    position: 'Senior Tow Operator',
    inspectionStatus: 'completed',
    inspectionProgress: 100,
    lastInspection: new Date(2026, 1, 24, 7, 30),
  },
  {
    id: '2',
    name: 'Sarah Johnson',
    email: 'sarah.johnson@towcompany.com',
    position: 'Tow Operator',
    inspectionStatus: 'completed',
    inspectionProgress: 100,
    lastInspection: new Date(2026, 1, 24, 8, 15),
  },
  {
    id: '3',
    name: 'Michael Chen',
    email: 'michael.chen@towcompany.com',
    position: 'Tow Operator',
    inspectionStatus: 'completed',
    inspectionProgress: 100,
    lastInspection: new Date(2026, 1, 24, 6, 45),
  },
  {
    id: '4',
    name: 'Emily Rodriguez',
    email: 'emily.rodriguez@towcompany.com',
    position: 'Lead Tow Operator',
    inspectionStatus: 'completed',
    inspectionProgress: 100,
    lastInspection: new Date(2026, 1, 24, 7, 0),
  },
  {
    id: '5',
    name: 'David Thompson',
    email: 'david.thompson@towcompany.com',
    position: 'Tow Operator',
    inspectionStatus: 'started',
    inspectionProgress: 65,
    lastInspection: new Date(2026, 1, 24, 9, 0),
  },
  {
    id: '6',
    name: 'Lisa Anderson',
    email: 'lisa.anderson@towcompany.com',
    position: 'Tow Operator',
    inspectionStatus: 'started',
    inspectionProgress: 45,
    lastInspection: new Date(2026, 1, 24, 9, 30),
  },
  {
    id: '7',
    name: 'James Wilson',
    email: 'james.wilson@towcompany.com',
    position: 'Tow Operator',
    inspectionStatus: 'started',
    inspectionProgress: 30,
  },
  {
    id: '8',
    name: 'Maria Garcia',
    email: 'maria.garcia@towcompany.com',
    position: 'Senior Tow Operator',
    inspectionStatus: 'not-started',
    inspectionProgress: 0,
  },
  {
    id: '9',
    name: 'Robert Brown',
    email: 'robert.brown@towcompany.com',
    position: 'Tow Operator',
    inspectionStatus: 'not-started',
    inspectionProgress: 0,
  },
  {
    id: '10',
    name: 'Jennifer Lee',
    email: 'jennifer.lee@towcompany.com',
    position: 'Tow Operator',
    inspectionStatus: 'not-started',
    inspectionProgress: 0,
  },
  {
    id: '11',
    name: 'Christopher Davis',
    email: 'christopher.davis@towcompany.com',
    position: 'Lead Tow Operator',
    inspectionStatus: 'not-started',
    inspectionProgress: 0,
  },
  {
    id: '12',
    name: 'Amanda Taylor',
    email: 'amanda.taylor@towcompany.com',
    position: 'Tow Operator',
    inspectionStatus: 'not-started',
    inspectionProgress: 0,
  },
];

// Generate shifts for the current week
const generateShifts = () => {
  const shifts = [];
  const today = new Date(2026, 1, 24); // Tuesday, February 24, 2026

  mockEmployees.forEach((employee, index) => {
    // Create some variety in schedules
    const weekdays = index % 3 === 0 ? [1, 2, 3, 4, 5] : [0, 1, 2, 3, 4, 5, 6]; // Some work weekdays only

    for (let day = -7; day < 14; day++) {
      const shiftDate = new Date(today);
      shiftDate.setDate(today.getDate() + day);

      const dayOfWeek = shiftDate.getDay();

      if (weekdays.includes(dayOfWeek)) {
        const isModified = Math.random() > 0.8; // 20% chance of being modified
        const isCustom = Math.random() > 0.9; // 10% chance of being custom

        let startHour = 9;
        let duration = 8;

        if (isModified || isCustom) {
          startHour = [7, 8, 9, 10, 14][Math.floor(Math.random() * 5)];
          duration = [6, 8, 10, 12][Math.floor(Math.random() * 4)];
        }

        const start = new Date(shiftDate);
        start.setHours(startHour, 0, 0, 0);

        const end = new Date(start);
        end.setHours(start.getHours() + duration, 0, 0, 0);

        shifts.push({
          id: `shift-${employee.id}-${day}`,
          employeeId: employee.id,
          startTime: start,
          endTime: end,
          duration,
          type: isCustom ? 'custom' : 'default',
          isModified: isModified && !isCustom,
        });
      }
    }
  });

  return shifts;
};

export const mockShifts = generateShifts();
