
import React from 'react';
import { Reminder } from '../types';
import ReminderItem from './ReminderItem';

interface SummaryListProps {
  reminders: Reminder[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

const SummaryList: React.FC<SummaryListProps> = ({ reminders, onToggle, onDelete }) => {
  if (reminders.length === 0) return null;

  return (
    <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden">
      <div className="px-8 py-5 bg-slate-50/50 border-b border-slate-100 flex items-center justify-between">
        <h3 className="font-black text-emerald-950 uppercase tracking-[0.2em] text-xs">Activity Feed</h3>
        <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full uppercase">{reminders.length} Records</span>
      </div>
      <div className="p-6 space-y-4">
        {reminders.map(reminder => (
          <div key={reminder.id} className="relative group">
            <div className="absolute -left-3 top-2 bottom-2 w-1.5 bg-emerald-500 rounded-full opacity-0 group-hover:opacity-100 transition-all scale-y-0 group-hover:scale-y-100 origin-center"></div>
            <div className="flex flex-col gap-4">
              <ReminderItem 
                reminder={reminder} 
                onToggle={onToggle} 
                onDelete={onDelete} 
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SummaryList;
