import React, { useState, useMemo } from 'react';
import {
  Plus,
  Flame,
  Award,
  Sparkles,
  Droplets,
  BookOpen,
  Footprints,
  Clock,
  MoreVertical,
  Edit2,
  Trash2,
  Check,
  Calendar as CalendarIcon,
  Smile,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getFormattedDate } from '../../data/initialData';
import { Habit } from '../../types';
import { TeiyaSymbol } from '../common/TeiyaSymbol';

export const HabitTrackerView: React.FC = () => {
  const { habits, toggleHabitDay, deleteHabit, setActiveModal, setEditingHabit } = useApp();
  const [selectedHabitForHistory, setSelectedHabitForHistory] = useState<Habit | null>(null);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  // Last 7 days dates
  const last7Days = useMemo(() => {
    const list: { dateStr: string; label: string; dayNumber: number; isToday: boolean }[] = [];
    const todayStr = getFormattedDate(0);

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const ds = d.toISOString().split('T')[0];
      list.push({
        dateStr: ds,
        label: d.toLocaleDateString('en-US', { weekday: 'narrow' }),
        dayNumber: d.getDate(),
        isToday: ds === todayStr,
      });
    }
    return list;
  }, []);

  // Compute overall weekly consistency
  const overallConsistency = useMemo(() => {
    if (habits.length === 0) return 0;
    let totalPossible = habits.length * 7;
    let completedCount = 0;

    habits.forEach((h) => {
      last7Days.forEach((day) => {
        if (h.completions[day.dateStr]) completedCount++;
      });
    });

    return Math.round((completedCount / totalPossible) * 100);
  }, [habits, last7Days]);

  const getHabitIcon = (iconName: string) => {
    switch (iconName) {
      case 'droplets':
        return <Droplets className="w-5 h-5 text-sky-500" />;
      case 'book-open':
        return <BookOpen className="w-5 h-5 text-indigo-500" />;
      case 'footprints':
        return <Footprints className="w-5 h-5 text-emerald-500" />;
      case 'sparkles':
      default:
        return <Sparkles className="w-5 h-5 text-amber-500" />;
    }
  };

  const handleEdit = (habit: Habit) => {
    setEditingHabit(habit);
    setActiveModal('habit');
    setActiveMenuId(null);
  };

  const handleDelete = (id: string) => {
    deleteHabit(id);
    setActiveMenuId(null);
  };

  return (
    <div className="space-y-5 sm:space-y-6 pb-6 pt-1 max-w-full overflow-hidden">
      {/* 1. Header & Encouraging Philosophy Card */}
      <section className="bg-white dark:bg-[#202A3D] rounded-3xl p-4 sm:p-5 border border-slate-200/70 dark:border-slate-800/80 shadow-[0_2px_12px_rgba(0,0,0,0.03)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold text-[#8297D8] uppercase tracking-wider block">
              Gentle Consistency
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#20283A] dark:text-[#F4F6FC] mt-0.5 break-words">
            Habit Tracker
          </h1>
          <p className="text-xs text-[#7C8497] dark:text-[#AAB4C8] mt-1 max-w-md leading-relaxed break-words">
            Every small effort counts. Tomorrow is always another opportunity to care for yourself.
          </p>
        </div>

        {/* Weekly Consistency summary badge */}
        <div className="flex items-center gap-3 bg-[#F7F8FC] dark:bg-[#151C2B] p-3 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 w-full sm:w-auto shrink-0">
          <div className="w-10 h-10 rounded-xl bg-[#EAF0FC] dark:bg-[#23314A] text-[#8297D8] flex items-center justify-center font-bold text-sm tabular-nums shrink-0">
            {overallConsistency}%
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[#20283A] dark:text-[#F4F6FC] truncate">
              7-Day Consistency
            </div>
            <div className="text-[11px] text-[#7C8497] dark:text-[#AAB4C8] truncate">
              {habits.length} active {habits.length === 1 ? 'routine' : 'routines'}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Habits List */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-[#20283A] dark:text-[#F4F6FC] truncate">
            Daily Habits
          </h2>
          <button
            onClick={() => {
              setEditingHabit(null);
              setActiveModal('habit');
            }}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#8297D8] text-white text-xs font-semibold hover:bg-[#6e85cf] transition-all shadow-xs shrink-0 min-h-[36px]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Habit</span>
          </button>
        </div>

        {habits.length === 0 ? (
          <div className="bg-white dark:bg-[#202A3D] rounded-3xl p-6 sm:p-8 border border-slate-200/70 dark:border-slate-800/80 text-center space-y-3">
            <div className="flex justify-center">
              <TeiyaSymbol size={48} className="mx-auto" />
            </div>
            <h3 className="text-sm font-semibold text-[#20283A] dark:text-[#F4F6FC]">
              No habits started yet
            </h3>
            <p className="text-xs text-[#7C8497] dark:text-[#AAB4C8] max-w-xs mx-auto leading-relaxed">
              Start small: a glass of water, five minutes of reading, or a quiet moment of stillness.
            </p>
            <button
              onClick={() => {
                setEditingHabit(null);
                setActiveModal('habit');
              }}
              className="px-4 py-2.5 rounded-xl bg-[#8297D8] text-white text-xs font-semibold hover:bg-[#6e85cf] transition-all min-h-[44px]"
            >
              Add your first habit
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {habits.map((habit) => {
              const isMenuOpen = activeMenuId === habit.id;

              return (
                <div
                  key={habit.id}
                  className="bg-white dark:bg-[#202A3D] rounded-3xl p-3.5 sm:p-5 border border-slate-200/70 dark:border-slate-800/80 shadow-[0_1px_6px_rgba(0,0,0,0.02)] space-y-3 sm:space-y-4 transition-all overflow-hidden"
                >
                  {/* Habit Header */}
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex items-start gap-2.5 sm:gap-3 min-w-0 flex-1">
                      <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center shrink-0 border border-slate-200/60 dark:border-slate-700/60">
                        {getHabitIcon(habit.icon)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start gap-1.5 flex-wrap">
                          <h3 className="text-sm font-semibold text-[#20283A] dark:text-[#F4F6FC] break-words">
                            {habit.name}
                          </h3>
                          {habit.isSample && (
                            <span className="text-[10px] text-slate-400 font-mono shrink-0">sample</span>
                          )}
                        </div>
                        {habit.description && (
                          <p className="text-xs text-[#7C8497] dark:text-[#AAB4C8] mt-0.5 break-words line-clamp-2 leading-relaxed">
                            {habit.description}
                          </p>
                        )}
                        {/* Unboxed metadata line */}
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#7C8497] dark:text-[#AAB4C8] mt-1.5">
                          <span>{habit.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>
                            Target: {habit.target.value} {habit.target.unit}
                          </span>
                          {habit.preferredTime && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="flex items-center gap-1 font-mono">
                                <Clock className="w-3 h-3" />
                                {habit.preferredTime}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Streak & options */}
                    <div className="flex items-center gap-1 shrink-0">
                      <div className="flex items-center gap-1 px-2 py-1 rounded-xl bg-amber-50/80 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 text-xs font-semibold">
                        <Flame className="w-3.5 h-3.5 fill-amber-400" />
                        <span className="tabular-nums">{habit.currentStreak}d</span>
                      </div>

                      <div className="relative">
                        <button
                          onClick={() => setActiveMenuId(isMenuOpen ? null : habit.id)}
                          className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#7C8497] hover:text-[#20283A] dark:hover:text-[#F4F6FC] transition-colors"
                          aria-label="Habit menu"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>

                        {isMenuOpen && (
                          <>
                            <div
                              className="fixed inset-0 z-20"
                              onClick={() => setActiveMenuId(null)}
                            />
                            <div className="absolute right-0 top-9 z-30 w-36 bg-white dark:bg-[#151C2B] rounded-xl shadow-lg border border-slate-200 dark:border-slate-800 py-1 text-xs">
                              <button
                                onClick={() => handleEdit(habit)}
                                className="w-full px-3 py-2 text-left flex items-center gap-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-[#20283A] dark:text-[#F4F6FC]"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                                Edit Habit
                              </button>
                              <button
                                onClick={() => setSelectedHabitForHistory(habit)}
                                className="w-full px-3 py-2 text-left flex items-center gap-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-[#20283A] dark:text-[#F4F6FC]"
                              >
                                <CalendarIcon className="w-3.5 h-3.5" />
                                History Log
                              </button>
                              <button
                                onClick={() => handleDelete(habit.id)}
                                className="w-full px-3 py-2 text-left flex items-center gap-2 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                Delete
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* 7-day horizontal completion bubbles (Never overflow on 320px) */}
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800/70">
                    <div className="flex items-center justify-between text-[11px] text-[#7C8497] mb-2 px-0.5">
                      <span>Past 7 days</span>
                      <span>Best streak: {habit.bestStreak} days</span>
                    </div>

                    <div className="grid grid-cols-7 gap-1 sm:gap-2 w-full">
                      {last7Days.map((day) => {
                        const isDone = !!habit.completions[day.dateStr];

                        return (
                          <button
                            key={day.dateStr}
                            onClick={() => toggleHabitDay(habit.id, day.dateStr)}
                            className={`flex flex-col items-center justify-center py-1.5 sm:py-2 px-0.5 sm:px-1 rounded-2xl transition-all duration-200 min-h-[46px] sm:min-h-[50px] min-w-0 ${
                              isDone
                                ? 'bg-emerald-500 text-white shadow-xs'
                                : day.isToday
                                ? 'bg-[#EAF0FC] dark:bg-[#23314A] text-[#8297D8] border border-[#8297D8]/40 hover:border-[#8297D8]'
                                : 'bg-slate-100/80 dark:bg-slate-800/60 text-[#7C8497] hover:bg-slate-200/80 dark:hover:bg-slate-800'
                            }`}
                            aria-label={`Toggle ${habit.name} on ${day.dateStr}`}
                          >
                            <span className="text-[9px] sm:text-[10px] uppercase font-semibold opacity-80 leading-none">
                              {day.label}
                            </span>
                            <span className="text-[11px] sm:text-xs font-bold mt-1 leading-none tabular-nums">
                              {day.dayNumber}
                            </span>
                            {isDone && <Check className="w-3 h-3 stroke-[3] mt-0.5 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* History Log Modal for Selected Habit */}
      {selectedHabitForHistory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white dark:bg-[#151C2B] rounded-3xl w-full max-w-md p-5 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h3 className="text-base font-bold text-[#20283A] dark:text-[#F4F6FC] break-words">
                  {selectedHabitForHistory.name}
                </h3>
                <span className="text-xs text-[#7C8497]">Completion History Log</span>
              </div>
              <button
                onClick={() => setSelectedHabitForHistory(null)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#7C8497] hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                <span>Current Streak:</span>
                <span className="font-bold text-[#8297D8]">
                  {selectedHabitForHistory.currentStreak} days
                </span>
              </div>
              <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                <span>Best Streak:</span>
                <span className="font-bold text-amber-500">
                  {selectedHabitForHistory.bestStreak} days
                </span>
              </div>
              <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                <span>Total Days Recorded:</span>
                <span className="font-bold">
                  {Object.values(selectedHabitForHistory.completions).filter(Boolean).length} completions
                </span>
              </div>
            </div>

            <button
              onClick={() => setSelectedHabitForHistory(null)}
              className="w-full py-2.5 rounded-xl bg-[#8297D8] text-white text-xs font-semibold hover:bg-[#6e85cf] min-h-[44px]"
            >
              Close Log
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
