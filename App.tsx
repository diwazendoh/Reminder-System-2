import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { RoomID, Reminder } from './types.ts';
import { ROOMS } from './constants.tsx';
import { supabase } from './lib/supabase.ts';
import ReminderForm from './components/ReminderForm.tsx';
import RoomCard from './components/RoomCard.tsx';
import SummaryList from './components/SummaryList.tsx';

type View = 'dashboard' | 'directory';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<View>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [lastSynced, setLastSynced] = useState<Date>(new Date());

  const fetchReminders = useCallback(async () => {
    try {
      setLoading(true);
      const { data, error: supabaseError } = await supabase
        .from('reminders')
        .select('*')
        .order('created_at', { ascending: false });

      if (supabaseError) {
        if (supabaseError.code === '42P01') {
          setNeedsSetup(true);
          return;
        }
        throw supabaseError;
      }

      const mapped = (data || []).map(r => ({
        id: r.id,
        title: r.title,
        room: r.room as RoomID,
        dueTime: r.due_time,
        createdAt: Number(r.created_at),
        completedAt: r.completed_at ? Number(r.completed_at) : undefined,
        isCompleted: r.is_completed
      }));

      setReminders(mapped);
      setNeedsSetup(false);
      setError(null);
      setLastSynced(new Date());
    } catch (err: any) {
      setError(err.message || 'Failed to fetch ward data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReminders();

    const channel = supabase
      .channel('ward_realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reminders' }, (payload) => {
        setLastSynced(new Date());
        if (payload.eventType === 'INSERT') {
          const r = payload.new as any;
          const mapped: Reminder = {
            id: r.id, title: r.title, room: r.room as RoomID,
            dueTime: r.due_time, createdAt: Number(r.created_at),
            completedAt: r.completed_at ? Number(r.completed_at) : undefined,
            isCompleted: r.is_completed
          };
          setReminders(prev => {
             if (prev.find(p => p.id === mapped.id)) return prev;
             return [mapped, ...prev];
          });
        } else if (payload.eventType === 'UPDATE') {
          const r = payload.new as any;
          setReminders(prev => prev.map(item => item.id === r.id ? {
            ...item,
            title: r.title,
            room: r.room as RoomID,
            dueTime: r.due_time,
            isCompleted: r.is_completed,
            completedAt: r.completed_at ? Number(r.completed_at) : undefined
          } : item));
        } else if (payload.eventType === 'DELETE') {
          setReminders(prev => prev.filter(item => item.id !== payload.old.id));
        }
      })
      .subscribe();

    const handleResize = () => {
      if (window.innerWidth < 1024) setIsSidebarOpen(false);
      else setIsSidebarOpen(true);
    };
    
    window.addEventListener('resize', handleResize);
    return () => {
      supabase.removeChannel(channel);
      window.removeEventListener('resize', handleResize);
    };
  }, [fetchReminders]);

  const handleAddReminder = useCallback(async (title: string, room: RoomID, dueTime?: string) => {
    const newId = Math.random().toString(36).substring(2, 15);
    const createdAt = Date.now();
    const { error: insertError } = await supabase
      .from('reminders')
      .insert([{ id: newId, title, room, due_time: dueTime, created_at: createdAt, is_completed: false }]);
    if (insertError) alert(`Sync Error: ${insertError.message}`);
  }, []);

  const handleToggleReminder = useCallback(async (id: string) => {
    const target = reminders.find(r => r.id === id);
    if (!target) return;
    const nextState = !target.isCompleted;
    const { error: updateError } = await supabase
      .from('reminders')
      .update({ is_completed: nextState, completed_at: nextState ? Date.now() : null })
      .eq('id', id);
    if (updateError) alert(`Update Error: ${updateError.message}`);
  }, [reminders]);

  const handleDeleteReminder = useCallback(async (id: string) => {
    const { error: deleteError } = await supabase.from('reminders').delete().eq('id', id);
    if (deleteError) alert(`Delete Error: ${deleteError.message}`);
  }, []);

  const groupedReminders = useMemo(() => {
    const groups: Record<string, Reminder[]> = {};
    ROOMS.forEach(room => groups[room] = []);
    reminders.forEach(r => { if (groups[r.room]) groups[r.room].push(r); });
    return groups;
  }, [reminders]);

  const SQL_SETUP = `CREATE TABLE reminders (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  room TEXT NOT NULL,
  due_time TEXT,
  created_at BIGINT NOT NULL,
  completed_at BIGINT,
  is_completed BOOLEAN DEFAULT false
);
ALTER PUBLICATION supabase_realtime ADD TABLE reminders;
ALTER TABLE reminders DISABLE ROW LEVEL SECURITY;`;

  if (needsSetup) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-xl w-full bg-white rounded-[40px] shadow-2xl p-10 border border-slate-100">
          <div className="w-16 h-16 bg-emerald-600 rounded-3xl flex items-center justify-center mb-8 shadow-lg shadow-emerald-200">
            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 7v10c0 2 2 4 6 4s6-2 6-4V7M4 7c0 2 2 4 6 4s6-2 6-4" />
            </svg>
          </div>
          <h2 className="text-3xl font-black text-slate-900 mb-4">Initialize Database</h2>
          <div className="bg-slate-900 rounded-2xl p-6 mb-8 relative group">
            <button onClick={() => { navigator.clipboard.writeText(SQL_SETUP); alert('SQL Copied!'); }} className="absolute top-4 right-4 bg-emerald-600 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-emerald-500 transition-all">Copy</button>
            <pre className="text-emerald-400 text-xs font-mono overflow-x-auto whitespace-pre-wrap">{SQL_SETUP}</pre>
          </div>
          <button onClick={fetchReminders} className="w-full py-4 bg-emerald-600 text-white font-black rounded-2xl shadow-xl shadow-emerald-600/20 hover:bg-emerald-700 transition-all uppercase tracking-widest text-sm">Connect Ward</button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-50">
      {/* Mobile Top Bar */}
      <div className="md:hidden flex items-center justify-between p-4 bg-white border-b border-slate-200">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-emerald-600 rounded flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>
          </div>
          <span className="font-black text-slate-800 tracking-tight uppercase">WardPro</span>
        </div>
        <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 text-slate-600">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" /></svg>
        </button>
      </div>

      <aside className={`fixed md:sticky top-0 h-screen bg-white border-r border-slate-200 text-slate-900 transition-all duration-300 z-50 ${isSidebarOpen ? 'w-64 translate-x-0' : 'w-0 md:w-20 -translate-x-full md:translate-x-0 overflow-hidden'}`}>
        <div className="h-full flex flex-col">
          <div className="p-6 flex items-center justify-between">
            <div className={`flex items-center gap-3 ${!isSidebarOpen && 'md:hidden'}`}>
              <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center shadow-lg shadow-emerald-600/20"><svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg></div>
              <h1 className="font-black text-lg tracking-tight text-emerald-950">REMINDER</h1>
            </div>
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className={`hidden md:block p-2 text-slate-400 hover:text-emerald-600 transition-colors ${!isSidebarOpen && 'mx-auto'}`}>
              <svg className={`w-5 h-5 transition-transform ${!isSidebarOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" /></svg>
            </button>
          </div>

          <nav className="flex-1 px-4 space-y-2 mt-4">
            <button onClick={() => { setActiveView('dashboard'); if(window.innerWidth < 768) setIsSidebarOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${activeView === 'dashboard' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-500 hover:bg-emerald-50'}`}><svg className="w-6 h-6 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2z" /></svg><span className={!isSidebarOpen ? 'md:hidden' : ''}>Dashboard</span></button>
            <button onClick={() => { setActiveView('directory'); if(window.innerWidth < 768) setIsSidebarOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${activeView === 'directory' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-500 hover:bg-emerald-50'}`}><svg className="w-6 h-6 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg><span className={!isSidebarOpen ? 'md:hidden' : ''}>Directory</span></button>
          </nav>

          <div className="mt-auto p-4">
            <div className={`flex items-center transition-all ${isSidebarOpen ? 'bg-slate-50 p-3 rounded-2xl border border-slate-100 gap-3' : 'justify-center py-4'}`}>
              <div className="relative">
                <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
                <div className="absolute inset-0 w-2.5 h-2.5 bg-emerald-400 rounded-full animate-ping opacity-75"></div>
              </div>
              {isSidebarOpen && (
                <div className="flex flex-col min-w-0">
                  <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest leading-none">Sync Live</span>
                  <span className="text-[8px] font-bold text-slate-400 uppercase tracking-tighter mt-1 truncate">Updated {lastSynced.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </aside>

      {isSidebarOpen && <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 md:hidden" onClick={() => setIsSidebarOpen(false)} />}

      <main className="flex-1 p-4 md:p-10 overflow-y-auto">
        <div className="max-w-6xl mx-auto">
          {activeView === 'dashboard' ? (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2">
              <header className="mb-6">
                <h2 className="text-4xl font-black text-slate-900 mb-1">Dashboard</h2>
                <p className="text-slate-500 font-medium">Real-time ward management for today's shift.</p>
              </header>

              <ReminderForm onAdd={handleAddReminder} />
              
              <div className="mt-12">
                {reminders.length > 0 ? (
                  <SummaryList reminders={reminders} onToggle={handleToggleReminder} onDelete={handleDeleteReminder} />
                ) : (
                  <div className="py-20 flex flex-col items-center justify-center text-center opacity-40">
                    <div className="w-20 h-20 bg-emerald-100 rounded-[2.5rem] flex items-center justify-center mb-6 text-emerald-600">
                      <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <h3 className="text-xl font-black text-slate-900 uppercase tracking-widest">No Active Tasks</h3>
                    <p className="text-sm font-medium text-slate-500 mt-2">All patients are currently stable and tasks are complete.</p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-8 animate-in fade-in slide-in-from-right-2">
              <header className="mb-6">
                <h2 className="text-4xl font-black text-slate-900">Directory</h2>
                <p className="text-slate-500 font-medium">View activity status for all ward locations.</p>
              </header>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {ROOMS.map(room => (
                  <RoomCard key={room} room={room} reminders={groupedReminders[room]} onToggle={handleToggleReminder} onDelete={handleDeleteReminder} />
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;