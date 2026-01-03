import { useMemo, useState } from 'react';
import { HabitData } from './CompoundDaysTracker';
import * as Tooltip from '@radix-ui/react-tooltip';

interface CalendarGridProps {
  habitData: HabitData;
  onToggleDay: (date: string) => void;
  onAddNote: (date: string, note: string) => void;
  color: string;
}

export function CalendarGrid({ habitData, onToggleDay, color }: CalendarGridProps) {
  const [hoveredDate, setHoveredDate] = useState<string | null>(null);
  
  // Generate grid data (52 weeks x 7 days)
  const gridData = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const startOfYear = new Date(currentYear, 0, 1);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Find the first Sunday of the year (or the start date)
    const firstDay = new Date(startOfYear);
    const dayOfWeek = firstDay.getDay();
    
    // Create a map of date -> entry
    const entriesMap = new Map(
      habitData.entries.map(e => [e.date, e])
    );
    
    // Generate 52 weeks x 7 days
    const weeks: Array<Array<{
      date: Date;
      dateStr: string;
      isCompleted: boolean;
      isMissed: boolean;
      isToday: boolean;
      isFuture: boolean;
      note?: string;
    }>> = [];
    
    for (let week = 0; week < 52; week++) {
      const weekData = [];
      for (let day = 0; day < 7; day++) {
        const currentDate = new Date(startOfYear);
        currentDate.setDate(startOfYear.getDate() + (week * 7) + day - dayOfWeek);
        currentDate.setHours(0, 0, 0, 0);
        
        const dateStr = currentDate.toISOString().split('T')[0];
        const entry = entriesMap.get(dateStr);
        
        const isInCurrentYear = currentDate.getFullYear() === currentYear;
        const isFuture = currentDate > today;
        const isToday = currentDate.getTime() === today.getTime();
        const isCompleted = entry?.completed || false;
        const isMissed = !isCompleted && !isToday && !isFuture && isInCurrentYear;
        
        weekData.push({
          date: currentDate,
          dateStr,
          isCompleted,
          isMissed,
          isToday,
          isFuture: isFuture || !isInCurrentYear,
          note: entry?.note
        });
      }
      weeks.push(weekData);
    }
    
    return weeks;
  }, [habitData]);
  
  const getDayLabel = (dayIndex: number) => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return days[dayIndex];
  };
  
  const formatDate = (date: Date) => {
    return date.toLocaleDateString('default', { month: 'short', day: 'numeric', year: 'numeric' });
  };
  
  return (
    <Tooltip.Provider delayDuration={100}>
      <div className="overflow-x-auto">
        <div className="inline-flex gap-1">
          {/* Day labels */}
          <div className="flex flex-col gap-1 pr-2">
            <div className="h-4" /> {/* Spacer for month labels */}
            {[0, 1, 2, 3, 4, 5, 6].map(day => (
              <div key={day} className="h-3 flex items-center justify-end text-xs text-slate-500">
                {getDayLabel(day)}
              </div>
            ))}
          </div>
          
          {/* Grid */}
          {gridData.map((week, weekIndex) => (
            <div key={weekIndex} className="flex flex-col gap-1">
              {/* Month label */}
              <div className="h-4 text-xs text-slate-500">
                {week[0].date.getDate() <= 7 ? week[0].date.toLocaleDateString('default', { month: 'short' }) : ''}
              </div>
              
              {/* Days */}
              {week.map((day, dayIndex) => (
                <Tooltip.Root key={`${weekIndex}-${dayIndex}`}>
                  <Tooltip.Trigger asChild>
                    <button
                      onClick={() => !day.isFuture && onToggleDay(day.dateStr)}
                      onMouseEnter={() => setHoveredDate(day.dateStr)}
                      onMouseLeave={() => setHoveredDate(null)}
                      disabled={day.isFuture}
                      className={`
                        w-3 h-3 rounded-sm transition-all duration-200
                        ${day.isFuture ? 'bg-slate-100 cursor-not-allowed' : 'cursor-pointer'}
                        ${day.isCompleted ? 'hover:opacity-80' : ''}
                        ${day.isMissed ? 'bg-slate-200 hover:bg-slate-300' : ''}
                        ${day.isToday && !day.isCompleted ? 'ring-2 ring-offset-1 bg-white animate-pulse' : ''}
                        ${!day.isCompleted && !day.isMissed && !day.isToday && !day.isFuture ? 'bg-slate-100' : ''}
                      `}
                      style={{
                        backgroundColor: day.isCompleted ? color : undefined,
                        borderColor: day.isToday && !day.isCompleted ? color : undefined
                      }}
                      aria-label={formatDate(day.date)}
                    />
                  </Tooltip.Trigger>
                  <Tooltip.Portal>
                    <Tooltip.Content
                      className="bg-slate-900 text-white px-3 py-2 rounded text-sm shadow-lg z-50"
                      sideOffset={5}
                    >
                      <div className="space-y-1">
                        <div>{formatDate(day.date)}</div>
                        {day.isCompleted && <div style={{ color }}>✓ Completed</div>}
                        {day.isMissed && <div className="text-slate-400">Missed</div>}
                        {day.isToday && <div className="text-blue-400">Today</div>}
                        {day.note && <div className="text-slate-300 text-xs italic">{day.note}</div>}
                      </div>
                      <Tooltip.Arrow className="fill-slate-900" />
                    </Tooltip.Content>
                  </Tooltip.Portal>
                </Tooltip.Root>
              ))}
            </div>
          ))}
        </div>
        
        {/* Legend */}
        <div className="flex items-center gap-6 mt-6 text-sm text-slate-600">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: color }} />
            <span>Completed</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-slate-200 rounded-sm" />
            <span>Missed</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 ring-2 ring-offset-1 bg-white rounded-sm" style={{ borderColor: color }} />
            <span>Today</span>
          </div>
        </div>
      </div>
    </Tooltip.Provider>
  );
}