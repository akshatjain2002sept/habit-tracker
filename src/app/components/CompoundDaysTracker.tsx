import { useState, useMemo, useEffect } from 'react';
import { CalendarGrid } from './CalendarGrid';
import { StatsCards } from './StatsCards';
import { CumulativeChart } from './CumulativeChart';
import { HabitSelector, Habit } from './HabitSelector';

export interface DayEntry {
  date: string; // YYYY-MM-DD format
  completed: boolean;
  note?: string;
}

export interface HabitData {
  entries: DayEntry[];
}

interface MultiHabitData {
  habits: Habit[];
  selectedHabitId: string | null;
}

export function CompoundDaysTracker() {
  const [data, setData] = useState<MultiHabitData>({ habits: [], selectedHabitId: null });
  
  // Load from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('compoundDaysData');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        // Migrate old single-habit data if it exists
        if (parsed.entries && !parsed.habits) {
          const migratedHabit: Habit = {
            id: '1',
            name: 'My Habit',
            color: '#10b981',
            entries: parsed.entries
          };
          setData({ habits: [migratedHabit], selectedHabitId: '1' });
        } else {
          setData(parsed);
        }
      } catch (e) {
        console.error('Failed to parse stored data:', e);
      }
    } else {
      // Create a default habit for new users
      const defaultHabit: Habit = {
        id: '1',
        name: 'My Habit',
        color: '#10b981',
        entries: []
      };
      setData({ habits: [defaultHabit], selectedHabitId: '1' });
    }
  }, []);
  
  // Save to localStorage whenever data changes
  useEffect(() => {
    localStorage.setItem('compoundDaysData', JSON.stringify(data));
  }, [data]);
  
  const selectedHabit = data.habits.find(h => h.id === data.selectedHabitId);
  
  const createHabit = (name: string, color: string) => {
    const newHabit: Habit = {
      id: Date.now().toString(),
      name,
      color,
      entries: []
    };
    setData(prev => ({
      habits: [...prev.habits, newHabit],
      selectedHabitId: newHabit.id
    }));
  };
  
  const deleteHabit = (habitId: string) => {
    setData(prev => {
      const newHabits = prev.habits.filter(h => h.id !== habitId);
      const newSelectedId = prev.selectedHabitId === habitId 
        ? (newHabits[0]?.id || null)
        : prev.selectedHabitId;
      return {
        habits: newHabits,
        selectedHabitId: newSelectedId
      };
    });
  };
  
  const renameHabit = (habitId: string, newName: string) => {
    setData(prev => ({
      ...prev,
      habits: prev.habits.map(h => 
        h.id === habitId ? { ...h, name: newName } : h
      )
    }));
  };
  
  const toggleDay = (dateStr: string) => {
    if (!data.selectedHabitId) return;
    
    setData(prev => ({
      ...prev,
      habits: prev.habits.map(habit => {
        if (habit.id !== prev.selectedHabitId) return habit;
        
        const existingIndex = habit.entries.findIndex(e => e.date === dateStr);
        
        if (existingIndex >= 0) {
          const newEntries = [...habit.entries];
          newEntries[existingIndex] = {
            ...newEntries[existingIndex],
            completed: !newEntries[existingIndex].completed
          };
          return { ...habit, entries: newEntries };
        } else {
          return {
            ...habit,
            entries: [...habit.entries, { date: dateStr, completed: true }]
          };
        }
      })
    }));
  };
  
  const addNote = (dateStr: string, note: string) => {
    if (!data.selectedHabitId) return;
    
    setData(prev => ({
      ...prev,
      habits: prev.habits.map(habit => {
        if (habit.id !== prev.selectedHabitId) return habit;
        
        const existingIndex = habit.entries.findIndex(e => e.date === dateStr);
        
        if (existingIndex >= 0) {
          const newEntries = [...habit.entries];
          newEntries[existingIndex] = {
            ...newEntries[existingIndex],
            note
          };
          return { ...habit, entries: newEntries };
        } else {
          return {
            ...habit,
            entries: [...habit.entries, { date: dateStr, completed: false, note }]
          };
        }
      })
    }));
  };
  
  // Calculate stats
  const stats = useMemo(() => {
    if (!selectedHabit) {
      return { totalDays: 0, rateThisMonth: 0, bestMonth: 'N/A' };
    }
    
    const currentYear = new Date().getFullYear();
    const startOfYear = new Date(currentYear, 0, 1);
    const completedEntries = selectedHabit.entries.filter(e => e.completed);
    
    // Total days this year
    const totalDays = completedEntries.filter(e => {
      const entryDate = new Date(e.date);
      return entryDate.getFullYear() === currentYear;
    }).length;
    
    // Rate this month
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentMonthYear = now.getFullYear();
    const daysInMonth = new Date(currentMonthYear, currentMonth + 1, 0).getDate();
    const completedThisMonth = completedEntries.filter(e => {
      const entryDate = new Date(e.date);
      return entryDate.getMonth() === currentMonth && entryDate.getFullYear() === currentMonthYear;
    }).length;
    const currentDayOfMonth = now.getDate();
    const rateThisMonth = currentDayOfMonth > 0 ? Math.round((completedThisMonth / currentDayOfMonth) * 100) : 0;
    
    // Best month
    const monthlyStats: { [key: string]: { completed: number; total: number } } = {};
    
    // Count all days for each month up to today
    const todayTime = now.getTime();
    for (let d = new Date(startOfYear); d <= now; d.setDate(d.getDate() + 1)) {
      const monthKey = `${d.getFullYear()}-${d.getMonth()}`;
      if (!monthlyStats[monthKey]) {
        monthlyStats[monthKey] = { completed: 0, total: 0 };
      }
      monthlyStats[monthKey].total++;
    }
    
    // Add completed days
    completedEntries.forEach(e => {
      const entryDate = new Date(e.date);
      if (entryDate.getFullYear() === currentYear && entryDate <= now) {
        const monthKey = `${entryDate.getFullYear()}-${entryDate.getMonth()}`;
        if (monthlyStats[monthKey]) {
          monthlyStats[monthKey].completed++;
        }
      }
    });
    
    let bestMonth = { month: '', rate: 0 };
    Object.entries(monthlyStats).forEach(([key, data]) => {
      if (data.total > 0) {
        const rate = (data.completed / data.total) * 100;
        if (rate > bestMonth.rate) {
          const [year, month] = key.split('-').map(Number);
          const monthName = new Date(year, month).toLocaleString('default', { month: 'long' });
          bestMonth = { month: monthName, rate: Math.round(rate) };
        }
      }
    });
    
    return {
      totalDays,
      rateThisMonth,
      bestMonth: bestMonth.month ? `${bestMonth.month} - ${bestMonth.rate}%` : 'N/A'
    };
  }, [selectedHabit]);
  
  // Prepare cumulative data for chart
  const cumulativeData = useMemo(() => {
    if (!selectedHabit) return [];
    
    const currentYear = new Date().getFullYear();
    const startOfYear = new Date(currentYear, 0, 1);
    const today = new Date();
    
    const data: { date: string; total: number }[] = [];
    let cumulative = 0;
    
    const completedDates = new Set(
      selectedHabit.entries
        .filter(e => e.completed)
        .map(e => e.date)
    );
    
    for (let d = new Date(startOfYear); d <= today; d.setDate(d.getDate() + 1)) {
      const dateStr = d.toISOString().split('T')[0];
      if (completedDates.has(dateStr)) {
        cumulative++;
      }
      
      // Add data point every week to keep chart manageable
      if (d.getDay() === 0 || d.getTime() === today.getTime()) {
        data.push({
          date: `${d.getMonth() + 1}/${d.getDate()}`,
          total: cumulative
        });
      }
    }
    
    return data;
  }, [selectedHabit]);
  
  const habitData: HabitData = selectedHabit ? { entries: selectedHabit.entries } : { entries: [] };
  
  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 md:mb-8">
          <h1 className="text-slate-900 mb-2">Compound Days</h1>
          <p className="text-slate-600 mb-6">Every day counts. Your progress only grows.</p>
          
          <HabitSelector
            habits={data.habits}
            selectedHabitId={data.selectedHabitId}
            onSelectHabit={(habitId) => setData(prev => ({ ...prev, selectedHabitId: habitId }))}
            onCreateHabit={createHabit}
            onRenameHabit={renameHabit}
            onDeleteHabit={deleteHabit}
          />
        </div>
        
        {selectedHabit ? (
          <>
            <StatsCards
              totalDays={stats.totalDays}
              rateThisMonth={stats.rateThisMonth}
              bestMonth={stats.bestMonth}
              color={selectedHabit.color}
            />
            
            <div className="bg-white rounded-lg shadow-sm p-4 md:p-8 mb-6">
              <h2 className="text-slate-900 mb-6">Your Year</h2>
              <CalendarGrid
                habitData={habitData}
                onToggleDay={toggleDay}
                onAddNote={addNote}
                color={selectedHabit.color}
              />
            </div>
            
            <div className="bg-white rounded-lg shadow-sm p-4 md:p-8">
              <h2 className="text-slate-900 mb-6">Cumulative Progress</h2>
              <CumulativeChart data={cumulativeData} color={selectedHabit.color} />
            </div>
          </>
        ) : (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <p className="text-slate-500">Select or create a habit to get started</p>
          </div>
        )}
      </div>
    </div>
  );
}