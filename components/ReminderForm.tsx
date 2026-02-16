
import React, { useState, useEffect } from 'react';
import { RoomID } from '../types';
import { ROOMS } from '../constants';

interface ReminderFormProps {
  onAdd: (title: string, room: RoomID, dueTime?: string) => void;
}

const ReminderForm: React.FC<ReminderFormProps> = ({ onAdd }) => {
  const [title, setTitle] = useState('');
  const [room, setRoom] = useState<RoomID>(ROOMS[0]);
  const [dueTime, setDueTime] = useState('');

  useEffect(() => {
    setRoom(ROOMS[0]);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !room) return;
    onAdd(title.trim(), room, dueTime || undefined);
    setTitle('');
    setDueTime('');
  };

  return (
    <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden">
      <form onSubmit={handleSubmit} className="p-6 md:p-10">
        <div className="space-y-8">
          {/* Main Task Row: Full Width */}
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Task Description</label>
            <input
              type="text"
              placeholder="What needs to be done? Enter task details here..."
              className="w-full px-6 py-5 rounded-2xl border-2 border-slate-50 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all bg-slate-50 text-slate-800 placeholder:text-slate-300 font-bold text-xl md:text-2xl shadow-inner"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              autoFocus
            />
          </div>

          {/* Secondary Controls Row */}
          <div className="flex flex-col md:flex-row gap-6 items-end">
            <div className="w-full md:flex-1 space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Location</label>
              <div className="relative group">
                <select
                  className="w-full px-5 py-4 rounded-2xl border-2 border-slate-50 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all bg-slate-50 text-emerald-900 font-bold appearance-none cursor-pointer text-lg"
                  value={room}
                  onChange={(e) => setRoom(e.target.value as RoomID)}
                  required
                >
                  {ROOMS.map(r => (
                    <option key={r} value={r}>{r === 'Ward' ? 'General Ward' : `Room ${r}`}</option>
                  ))}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-emerald-600">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="w-full md:w-56 space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Due At (Optional)</label>
              <input
                type="time"
                className="w-full px-5 py-4 rounded-2xl border-2 border-slate-50 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all bg-slate-50 text-slate-800 font-bold cursor-pointer text-lg"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={!title.trim()}
              className="w-full md:w-auto px-16 py-4 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-100 disabled:text-slate-300 disabled:cursor-not-allowed text-white font-black rounded-2xl shadow-xl shadow-emerald-600/20 transition-all active:scale-95 flex items-center justify-center gap-3 uppercase tracking-widest text-sm h-[64px]"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" />
              </svg>
              Add Task
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default ReminderForm;
