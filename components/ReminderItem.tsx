import React from 'react';
import { Reminder } from '../types';

interface ReminderItemProps {
  reminder: Reminder;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

const ReminderItem: React.FC<ReminderItemProps> = ({ reminder, onToggle, onDelete }) => {
  const formatTime = (ts: number) => new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const handleDelete = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onDelete(reminder.id);
  };

  return (
    <div 
      className={`group flex items-center justify-between p-4 rounded-2xl border transition-all duration-200 ${
        reminder.isCompleted 
          ? 'bg-slate-50 border-slate-100 opacity-60' 
          : 'bg-white border-slate-100 hover:border-emerald-200 hover:shadow-lg'
      }`}
    >
      <div className="flex items-start gap-4 flex-1 overflow-hidden">
        <button
          onClick={() => onToggle(reminder.id)}
          className={`flex-shrink-0 mt-0.5 w-8 h-8 rounded-xl border-2 transition-all flex items-center justify-center ${
            reminder.isCompleted 
              ? 'bg-emerald-500 border-emerald-500 text-white' 
              : 'bg-white border-slate-200 hover:border-emerald-500 hover:bg-emerald-50'
          }`}
        >
          {reminder.isCompleted ? (
            <svg className="w-5 h-5 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={4}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          ) : (
            <div className="w-2.5 h-2.5 rounded-full bg-slate-100 group-hover:bg-emerald-300 transition-colors pointer-events-none"></div>
          )}
        </button>
        
        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
             <span className={`text-base font-bold leading-snug break-words ${reminder.isCompleted ? 'line-through text-slate-400' : 'text-slate-900'}`}>
              {reminder.title}
            </span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-black bg-emerald-50 text-emerald-700 uppercase tracking-tighter">
              {reminder.room === 'Ward' ? 'General' : `R${reminder.room}`}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 mt-2">
            {reminder.dueTime && (
              <span className={`text-[10px] px-2 py-0.5 rounded-md font-black uppercase tracking-wider ${
                reminder.isCompleted ? 'bg-slate-200 text-slate-500' : 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/20'
              }`}>
                DUE {reminder.dueTime}
              </span>
            )}
            <span className="text-[10px] font-bold text-slate-300 uppercase tracking-tight">
              {formatTime(reminder.createdAt)}
            </span>
            {reminder.completedAt && (
              <span className="text-[10px] font-black text-emerald-600 uppercase">
                COMPLETED {formatTime(reminder.completedAt)}
              </span>
            )}
          </div>
        </div>
      </div>

      <button
        onClick={handleDelete}
        className="ml-3 p-3 rounded-xl text-slate-300 hover:text-rose-600 hover:bg-rose-50 transition-all flex-shrink-0 cursor-pointer active:scale-90 relative z-10"
        title="Delete Task"
        aria-label="Delete Task"
      >
        <svg className="w-5 h-5 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      </button>
    </div>
  );
};

export default ReminderItem;