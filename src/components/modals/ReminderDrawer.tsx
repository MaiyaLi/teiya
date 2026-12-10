import React, { useState } from 'react';
import {
  X,
  Bell,
  Clock,
  Plus,
  Check,
  RotateCcw,
  Trash2,
  AlertCircle,
  Info,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getFormattedDate } from '../../data/initialData';
import { Reminder } from '../../types';

export const ReminderDrawer: React.FC = () => {
  const {
    isRemindersOpen,
    setIsRemindersOpen,
    reminders,
    addReminder,
    toggleReminder,
    snoozeReminder,
    deleteReminder,
  } = useApp();

  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [type, setType] = useState<Reminder['type']>('personal');
  const [date, setDate] = useState(getFormattedDate(0));
  const [time, setTime] = useState('12:00');
  const [repeating, setRepeating] = useState<Reminder['repeating']>('none');

  if (!isRemindersOpen) return null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    addReminder({
      title: title.trim(),
      type,
      date,
      time,
      repeating,
      completed: false,
    });

    setTitle('');
    setIsAdding(false);
  };

  const pendingReminders = reminders.filter((r) => !r.completed);
  const completedReminders = reminders.filter((r) => r.completed);

  return (
    <div className="fixed inset-0 z-50 flex items-stretch justify-end bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#151C2B] w-full sm:max-w-md h-full flex flex-col shadow-2xl border-l border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5 min-w-0 pr-2">
            <div className="w-8 h-8 rounded-xl bg-[#EAF0FC] dark:bg-[#202A3D] text-[#8297D8] flex items-center justify-center shrink-0">
              <Bell className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-[#20283A] dark:text-[#F4F6FC] truncate">
                Reminders & Schedule
              </h2>
              <span className="text-[11px] text-[#7C8497] dark:text-[#AAB4C8] block truncate">
                {pendingReminders.length} pending · gentle alerts
              </span>
            </div>
          </div>
          <button
            onClick={() => setIsRemindersOpen(false)}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#7C8497] hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0 transition-colors"
            aria-label="Close Reminders"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Environmental Notice per Requirement 10 */}
        <div className="mx-3.5 sm:mx-4 mt-3 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 flex items-start gap-2 text-xs text-[#7C8497] dark:text-[#AAB4C8] shrink-0">
          <Info className="w-4 h-4 text-[#8297D8] shrink-0 mt-0.5" />
          <p className="leading-relaxed text-[11px] break-words flex-1 min-w-0">
            <strong className="text-[#20283A] dark:text-[#F4F6FC]">Prototype Notice:</strong> In this web environment, reminders are simulated locally in-app. The planned native Android build will dispatch real system alarms via WorkManager & NotificationManager.
          </p>
        </div>

        {/* Add reminder trigger / inline form */}
        <div className="p-3.5 sm:p-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
          {isAdding ? (
            <form onSubmit={handleCreate} className="space-y-3 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Reminder title..."
                className="w-full px-3 py-2 text-xs rounded-xl bg-white dark:bg-[#151C2B] border border-slate-200 dark:border-slate-700 text-[#20283A] dark:text-[#F4F6FC] focus:outline-none focus:ring-2 focus:ring-[#8297D8]"
                required
                autoFocus
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-medium text-[#7C8497] mb-0.5">Date</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs rounded-xl bg-white dark:bg-[#151C2B] border border-slate-200 dark:border-slate-700 text-[#20283A] dark:text-[#F4F6FC]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-medium text-[#7C8497] mb-0.5">Time</label>
                  <input
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs rounded-xl bg-white dark:bg-[#151C2B] border border-slate-200 dark:border-slate-700 text-[#20283A] dark:text-[#F4F6FC]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-3 py-1.5 text-xs text-[#7C8497] hover:text-[#20283A] rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-[#8297D8] text-white rounded-xl text-xs font-semibold hover:bg-[#6e85cf] transition-colors shadow-xs"
                >
                  Set Reminder
                </button>
              </div>
            </form>
          ) : (
            <button
              onClick={() => setIsAdding(true)}
              className="w-full py-2.5 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-xs font-medium text-[#7C8497] dark:text-[#AAB4C8] hover:text-[#8297D8] hover:border-[#8297D8] flex items-center justify-center gap-1.5 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create New Reminder</span>
            </button>
          )}
        </div>

        {/* Reminders List */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-4 space-y-4">
          <div className="space-y-2">
            <h3 className="text-[11px] font-semibold text-[#7C8497] uppercase tracking-wider">
              Pending ({pendingReminders.length})
            </h3>
            {pendingReminders.length === 0 ? (
              <p className="text-xs text-[#7C8497] py-2">No pending reminders right now.</p>
            ) : (
              pendingReminders.map((rem) => (
                <div
                  key={rem.id}
                  className="p-3.5 rounded-2xl bg-white dark:bg-[#202A3D] border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex items-start gap-2.5 min-w-0 flex-1">
                      <button
                        onClick={() => toggleReminder(rem.id)}
                        className="w-7 h-7 rounded-lg border border-slate-300 dark:border-slate-600 flex items-center justify-center text-[#7C8497] hover:border-[#8297D8] transition-colors shrink-0 mt-0.5"
                        title="Mark as completed"
                        aria-label="Mark reminder completed"
                      >
                        <Clock className="w-3.5 h-3.5 text-amber-500" />
                      </button>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-[#20283A] dark:text-[#F4F6FC] break-words">
                          {rem.title}
                        </div>
                        <div className="text-[11px] text-[#7C8497] font-mono mt-0.5 break-words">
                          {rem.date} at {rem.time} {rem.repeating !== 'none' && `· repeats ${rem.repeating}`}
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => deleteReminder(rem.id)}
                      className="text-slate-300 dark:text-slate-600 hover:text-rose-500 dark:hover:text-rose-400 p-1 shrink-0 transition-colors"
                      title="Delete reminder"
                      aria-label="Delete reminder"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Snooze actions */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-[#7C8497]">
                    <span className="text-[10px] uppercase font-semibold mr-1">Snooze:</span>
                    <button
                      onClick={() => snoozeReminder(rem.id, 15)}
                      className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-[#8297D8] hover:text-white transition-colors"
                    >
                      +15m
                    </button>
                    <button
                      onClick={() => snoozeReminder(rem.id, 60)}
                      className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-[#8297D8] hover:text-white transition-colors"
                    >
                      +1h
                    </button>
                    <button
                      onClick={() => snoozeReminder(rem.id, 1440)}
                      className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-[#8297D8] hover:text-white transition-colors"
                    >
                      Tomorrow
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Completed Reminders */}
          {completedReminders.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <h3 className="text-[11px] font-semibold text-[#7C8497] uppercase tracking-wider">
                Completed ({completedReminders.length})
              </h3>
              {completedReminders.map((rem) => (
                <div
                  key={rem.id}
                  className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/40 opacity-75 flex items-center justify-between text-xs gap-2"
                >
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span className="line-through text-[#7C8497] truncate">{rem.title}</span>
                  </div>
                  <button
                    onClick={() => deleteReminder(rem.id)}
                    className="text-slate-300 dark:text-slate-600 hover:text-rose-500 p-1 shrink-0 transition-colors"
                    aria-label="Delete completed reminder"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
