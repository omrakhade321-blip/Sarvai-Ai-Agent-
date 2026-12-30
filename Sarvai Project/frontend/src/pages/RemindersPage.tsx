import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import {
  Calendar, Clock, CheckCircle2, Circle, Trash2, Plus,
  Bell, AlertTriangle, Filter, Sparkles
} from 'lucide-react';

interface ReminderItem {
  id: number;
  title: string;
  description?: string;
  reminder_time: string;
  category: string;
  is_completed: boolean;
}

export const RemindersPage: React.FC = () => {
  const [reminders, setReminders] = useState<ReminderItem[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('general');
  const [reminderTime, setReminderTime] = useState('');
  const [filter, setFilter] = useState('all');

  const fetchReminders = async () => {
    try {
      const res = await api.get('/reminders/');
      setReminders(res.data);
    } catch (e) {
      console.warn(e);
    }
  };

  useEffect(() => {
    fetchReminders();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !reminderTime) return;

    try {
      await api.post('/reminders/', {
        title,
        description,
        reminder_time: new Date(reminderTime).toISOString(),
        category
      });
      setTitle('');
      setDescription('');
      setReminderTime('');
      fetchReminders();
    } catch (e) {
      console.warn(e);
    }
  };

  const toggleComplete = async (id: number) => {
    try {
      await api.put(`/reminders/${id}/complete`);
      fetchReminders();
    } catch (e) {
      console.warn(e);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await api.delete(`/reminders/${id}`);
      fetchReminders();
    } catch (e) {
      console.warn(e);
    }
  };

  const filteredReminders = reminders.filter(r => {
    if (filter === 'all') return true;
    return r.category === filter;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
          Citizen Reminders & Scheduled Tasks
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Set proactive reminders for medicine routines, PM-Kisan e-KYC deadlines, agricultural sprays, and academic exams.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Create Reminder Card */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
            <Plus className="w-4 h-4 text-purple-600" />
            <span>Create New Reminder</span>
          </h3>

          <form onSubmit={handleCreate} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Reminder Title
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Evening BP medicine, PM-Kisan deadline"
                className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="general">General</option>
                <option value="health">Health & Medicine</option>
                <option value="agriculture">Agriculture & Spraying</option>
                <option value="citizen">Government & Scheme</option>
                <option value="study">Academic & Exam</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Date & Time
              </label>
              <input
                type="datetime-local"
                required
                value={reminderTime}
                onChange={(e) => setReminderTime(e.target.value)}
                className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Description / Notes
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                placeholder="Extra instructions or location..."
                className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs shadow-md transition-colors"
            >
              Save Reminder
            </button>
          </form>
        </div>

        {/* Reminders List */}
        <div className="md:col-span-2 glass-panel p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-700/60 pb-3">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-purple-600" />
              <span>Active Reminders ({filteredReminders.length})</span>
            </h3>

            {/* Filter pills */}
            <div className="flex items-center gap-1.5 text-xs">
              {['all', 'health', 'agriculture', 'citizen', 'study'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setFilter(cat)}
                  className={`px-2.5 py-1 rounded-lg capitalize text-[11px] font-semibold transition-colors ${
                    filter === cat
                      ? 'bg-purple-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            {filteredReminders.map((r) => (
              <div
                key={r.id}
                className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                  r.is_completed
                    ? 'bg-slate-50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 opacity-60'
                    : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 shadow-sm'
                }`}
              >
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => toggleComplete(r.id)}
                    className="text-purple-600 hover:text-purple-700 transition-colors"
                  >
                    {r.is_completed ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 fill-emerald-100" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-400" />
                    )}
                  </button>

                  <div>
                    <div className={`text-xs sm:text-sm font-bold ${
                      r.is_completed ? 'line-through text-slate-400' : 'text-slate-900 dark:text-white'
                    }`}>
                      {r.title}
                    </div>
                    {r.description && (
                      <p className="text-[11px] text-slate-500 mt-0.5">{r.description}</p>
                    )}
                    <div className="flex items-center gap-2 mt-1 text-[10px] text-slate-400">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(r.reminder_time).toLocaleString()}
                      </span>
                      <span>•</span>
                      <span className="uppercase font-semibold text-purple-600 dark:text-purple-400">{r.category}</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleDelete(r.id)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}

            {filteredReminders.length === 0 && (
              <div className="text-center py-12 text-xs text-slate-400">
                No reminders found in this category.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

