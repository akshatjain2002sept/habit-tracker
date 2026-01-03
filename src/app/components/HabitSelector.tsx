import { useState } from 'react';
import { Plus, Check, Edit2, Trash2 } from 'lucide-react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import * as Dialog from '@radix-ui/react-dialog';

export interface Habit {
  id: string;
  name: string;
  color: string;
  entries: Array<{
    date: string;
    completed: boolean;
    note?: string;
  }>;
}

interface HabitSelectorProps {
  habits: Habit[];
  selectedHabitId: string | null;
  onSelectHabit: (habitId: string) => void;
  onCreateHabit: (name: string, color: string) => void;
  onRenameHabit: (habitId: string, newName: string) => void;
  onDeleteHabit: (habitId: string) => void;
}

const PRESET_COLORS = [
  { name: 'Emerald', value: '#10b981' },
  { name: 'Blue', value: '#3b82f6' },
  { name: 'Purple', value: '#a855f7' },
  { name: 'Rose', value: '#f43f5e' },
  { name: 'Orange', value: '#f97316' },
  { name: 'Cyan', value: '#06b6d4' },
];

export function HabitSelector({
  habits,
  selectedHabitId,
  onSelectHabit,
  onCreateHabit,
  onRenameHabit,
  onDeleteHabit
}: HabitSelectorProps) {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newHabitName, setNewHabitName] = useState('');
  const [selectedColor, setSelectedColor] = useState(PRESET_COLORS[0].value);
  
  const selectedHabit = habits.find(h => h.id === selectedHabitId);
  
  const handleCreateHabit = () => {
    if (newHabitName.trim()) {
      onCreateHabit(newHabitName.trim(), selectedColor);
      setNewHabitName('');
      setSelectedColor(PRESET_COLORS[0].value);
      setIsCreateDialogOpen(false);
    }
  };
  
  return (
    <div className="flex items-center gap-4">
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <button className="flex items-center gap-3 bg-white px-4 py-3 rounded-lg shadow-sm hover:shadow-md transition-shadow border border-slate-200">
            {selectedHabit ? (
              <>
                <div 
                  className="w-4 h-4 rounded-full" 
                  style={{ backgroundColor: selectedHabit.color }}
                />
                <span className="text-slate-900">{selectedHabit.name}</span>
              </>
            ) : (
              <span className="text-slate-500">Select a habit</span>
            )}
            <svg className="w-4 h-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </DropdownMenu.Trigger>
        
        <DropdownMenu.Portal>
          <DropdownMenu.Content 
            className="bg-white rounded-lg shadow-lg border border-slate-200 p-2 min-w-[240px] z-50"
            sideOffset={5}
          >
            {habits.map(habit => (
              <DropdownMenu.Item
                key={habit.id}
                className="flex items-center gap-3 px-3 py-2 rounded hover:bg-slate-50 cursor-pointer outline-none"
                onClick={() => onSelectHabit(habit.id)}
              >
                <div 
                  className="w-4 h-4 rounded-full flex-shrink-0" 
                  style={{ backgroundColor: habit.color }}
                />
                <span className="text-slate-900 flex-1">{habit.name}</span>
                {selectedHabitId === habit.id && (
                  <Check className="w-4 h-4 text-emerald-600" />
                )}
              </DropdownMenu.Item>
            ))}
            
            {habits.length > 0 && <DropdownMenu.Separator className="h-px bg-slate-200 my-2" />}
            
            <DropdownMenu.Item
              className="flex items-center gap-3 px-3 py-2 rounded hover:bg-slate-50 cursor-pointer outline-none text-emerald-600"
              onClick={() => setIsCreateDialogOpen(true)}
            >
              <Plus className="w-4 h-4" />
              <span>Create new habit</span>
            </DropdownMenu.Item>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
      
      {selectedHabit && habits.length > 1 && (
        <button
          onClick={() => {
            if (confirm(`Are you sure you want to delete "${selectedHabit.name}"? This cannot be undone.`)) {
              onDeleteHabit(selectedHabit.id);
            }
          }}
          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
          title="Delete habit"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      )}
      
      {/* Create Habit Dialog */}
      <Dialog.Root open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/50 z-50" />
          <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg shadow-xl p-6 w-full max-w-md z-50">
            <Dialog.Title className="text-slate-900 mb-4">
              Create New Habit
            </Dialog.Title>
            
            <div className="space-y-4">
              <div>
                <label className="block text-slate-700 mb-2">Habit Name</label>
                <input
                  type="text"
                  value={newHabitName}
                  onChange={(e) => setNewHabitName(e.target.value)}
                  placeholder="e.g., Gym, Read, Meditate"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  onKeyDown={(e) => e.key === 'Enter' && handleCreateHabit()}
                  autoFocus
                />
              </div>
              
              <div>
                <label className="block text-slate-700 mb-2">Color</label>
                <div className="flex gap-2">
                  {PRESET_COLORS.map(color => (
                    <button
                      key={color.value}
                      onClick={() => setSelectedColor(color.value)}
                      className={`w-10 h-10 rounded-lg transition-all ${
                        selectedColor === color.value 
                          ? 'ring-2 ring-offset-2 ring-slate-400' 
                          : 'hover:scale-110'
                      }`}
                      style={{ backgroundColor: color.value }}
                      title={color.name}
                    />
                  ))}
                </div>
              </div>
              
              <div className="flex gap-3 pt-4">
                <button
                  onClick={handleCreateHabit}
                  disabled={!newHabitName.trim()}
                  className="flex-1 bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Create Habit
                </button>
                <Dialog.Close asChild>
                  <button className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
                    Cancel
                  </button>
                </Dialog.Close>
              </div>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
