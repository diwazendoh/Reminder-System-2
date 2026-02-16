
import React from 'react';
import { Reminder, RoomID } from '../types';
import ReminderItem from './ReminderItem';

interface RoomCardProps {
  room: RoomID;
  reminders: Reminder[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

const RoomCard: React.FC<RoomCardProps> = ({ room, reminders, onToggle, onDelete }) => {
  const pending = reminders.filter(r => !r.isCompleted);
  const completed = reminders.filter(r => r.isCompleted);

  const isWard = room === 'Ward';

  if (reminders.length === 0) return (
    <div className={`rounded-3xl border-2 p-8 flex flex-col items-center justify-center opacity-30 transition-all border-dashed ${
      isWard ? 'border-emerald-200 bg-emerald-50/10' : 'border-slate-200 bg-white'
    }`}>
      <h3 className={`font-black text-xl uppercase tracking-widest ${isWard ? 'text-emerald-400' : 'text-slate-400'}`}>
        {isWard ? 'General Ward' : room}
      </h3>
      <p className="text-[10px] font-black mt-2 uppercase tracking-tighter">No Active Tasks</p>
    </div>
  );

  return (
    <div className={`rounded-3xl border-2 overflow-hidden flex flex-col h-fit shadow-xl transition-all ${
      pending.length > 0 
        ? 'border-emerald-600' 
        : 'border-slate-200'
    }`}>
      <div className={`px-6 py-5 flex justify-between items-center ${
        pending.length > 0 
          ? 'bg-emerald-600 text-white' 
          : 'bg-slate-100 text-slate-600'
      }`}>
        <div className="flex flex-col">
          <span className={`text-[10px] font-black uppercase tracking-[0.2em] leading-tight ${
            pending.length > 0 ? 'text-emerald-100' : 'text-slate-400'
          }`}>
            Location
          </span>
          <h3 className="font-black text-2xl leading-tight">
            {isWard ? 'General Ward' : `Room ${room}`}
          </h3>
        </div>
        <div className={`h-12 w-12 rounded-2xl flex items-center justify-center font-black text-xl shadow-inner ${
          pending.length > 0 ? 'bg-white text-emerald-600' : 'bg-slate-200 text-slate-500'
        }`}>
          {pending.length}
        </div>
      </div>
      
      <div className="p-5 space-y-4 bg-white">
        {pending.length > 0 ? (
          <div className="space-y-4">
            {pending.map(r => (
              <ReminderItem key={r.id} reminder={r} onToggle={onToggle} onDelete={onDelete} />
            ))}
          </div>
        ) : (
          <div className="text-center py-6 border-2 border-emerald-50 border-dashed rounded-2xl">
            <p className="text-xs font-bold text-emerald-400 uppercase tracking-widest italic">All tasks clear</p>
          </div>
        )}

        {completed.length > 0 && (
          <div className="pt-5 mt-2 border-t border-slate-100">
            <div className="mb-4 flex items-center gap-3">
              <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Archive ({completed.length})</span>
              <div className="flex-1 h-px bg-slate-50"></div>
            </div>
            <div className="space-y-3">
              {completed.map(r => (
                <ReminderItem key={r.id} reminder={r} onToggle={onToggle} onDelete={onDelete} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RoomCard;
