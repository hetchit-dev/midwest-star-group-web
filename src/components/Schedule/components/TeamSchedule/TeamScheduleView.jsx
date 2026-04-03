import React from 'react';
import { Loader2 } from 'lucide-react';
import useTeamSchedule from './useTeamSchedule';
import WeekNavigation from './WeekNavigation';
import ShiftLegend from './ShiftLegend';
import DayCard from './DayCard';

const TeamScheduleView = () => {
  const {
    weekSchedule,
    weekLabel,
    currentWeekStart,
    loadingSchedules,
    goToPreviousWeek,
    goToNextWeek,
    goToCurrentWeek,
    goToDate,
  } = useTeamSchedule();

  return (
    <div className="space-y-4 mt-8">
      <WeekNavigation
        weekLabel={weekLabel}
        currentWeekStart={currentWeekStart}
        goToPreviousWeek={goToPreviousWeek}
        goToNextWeek={goToNextWeek}
        goToCurrentWeek={goToCurrentWeek}
        goToDate={goToDate}
      />

      <ShiftLegend />

      {loadingSchedules && (
        <div className="flex items-center justify-center gap-2 py-4 text-sm text-muted-dark">
          <Loader2 className="w-4 h-4 animate-spin" />
          Loading team schedules...
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {weekSchedule.map((day, index) => (
          <DayCard key={index} day={day} />
        ))}
      </div>
    </div>
  );
};

export default TeamScheduleView;
