import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Clock,
  Plus,
  Sparkles,
  Inbox,
  Calendar,
  AlertCircle,
  ChevronRight,
  MoreVertical,
  Check,
  Edit2,
  Trash2,
  BookOpen,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getFormattedDate } from '../../data/initialData';
import { Task } from '../../types';
import { TeiyaSymbol } from '../common/TeiyaSymbol';

export const TodayView: React.FC = () => {
  const {
    tasks,
    profile,
    toggleTaskCompletion,
    deleteTask,
    smartFocusTasks,
    setActiveModal,
    setEditingTask,
    setEditingHabit,
    setEditingNote,
    setIsLifeInboxOpen,
    setIsDailyReviewOpen,
    reminders,
    toggleReminder,
  } = useApp();

  const [activeTaskMenuId, setActiveTaskMenuId] = useState<string | null>(null);

  const todayStr = getFormattedDate(0);

  // Time-aware greeting
  const getGreetingData = () => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) {
      return {
        greeting: 'Good morning',
        sub: "Let's take today one step at a time.",
      };
    } else if (hour >= 12 && hour < 17) {
      return {
        greeting: 'Good afternoon',
        sub: 'Welcome back. Here is your day in gentle focus.',
      };
    } else if (hour >= 17 && hour < 21) {
      return {
        greeting: 'Good evening',
        sub: 'Take a breath. Wind down and celebrate what you achieved.',
      };
    } else {
      return {
        greeting: 'Good night',
        sub: 'Rest is just as important as progress. Sleep peacefully.',
      };
    }
  };

  const { greeting, sub } = getGreetingData();

  // Tasks scheduled for today or overdue
  const todayTasks = tasks.filter((t) => t.dueDate === todayStr);
  const overdueTasks = tasks.filter((t) => Boolean(t.dueDate) && t.dueDate < todayStr && !t.completed);
  const noDateTasks = tasks.filter((t) => !t.dueDate);
  const completedTodayCount = todayTasks.filter((t) => t.completed).length;
  const totalTodayCount = todayTasks.length;
  const completionPercent = totalTodayCount > 0 ? Math.round((completedTodayCount / totalTodayCount) * 100) : 0;

  // Reminders for today
  const todayReminders = reminders.filter((r) => r.date === todayStr);

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setActiveModal('task');
    setActiveTaskMenuId(null);
  };

  const handleDeleteTask = (id: string) => {
    deleteTask(id);
    setActiveTaskMenuId(null);
  };

  const formattedCurrentDate = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  }).format(new Date());

  return (
    <div className="space-y-5 sm:space-y-6 pb-6 pt-1 max-w-full overflow-hidden">
      {/* 1. Header & Greeting Card */}
      <section className="bg-white dark:bg-[#202A3D] rounded-3xl p-4 sm:p-6 border border-slate-200/70 dark:border-slate-800/80 shadow-[0_2px_12px_rgba(0,0,0,0.03)] transition-all">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <TeiyaSymbol size={42} className="shrink-0 mt-0.5" />
            <div className="min-w-0">
              <span className="text-[11px] font-semibold text-[#8297D8] dark:text-[#B8C6ED] uppercase tracking-wider block">
                {formattedCurrentDate}
              </span>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-bold tracking-tight text-[#20283A] dark:text-[#F4F6FC] mt-0.5 break-words">
                {greeting}, {profile.name}
              </h1>
              <p className="text-xs sm:text-sm text-[#7C8497] dark:text-[#AAB4C8] mt-1 leading-relaxed break-words">
                {sub}
              </p>
            </div>
          </div>

          {/* Daily Progress summary ring */}
          <div className="flex items-center gap-3.5 bg-[#F7F8FC] dark:bg-[#151C2B] p-3 sm:p-3.5 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 w-full sm:w-auto shrink-0">
            <div className="relative w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center shrink-0">
              <svg className="w-11 h-11 sm:w-12 sm:h-12 -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-slate-200 dark:text-slate-800"
                  strokeWidth="3.5"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="text-[#8297D8] transition-all duration-500 ease-out"
                  strokeDasharray={`${completionPercent}, 100`}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <span className="absolute text-[11px] sm:text-xs font-bold text-[#20283A] dark:text-[#F4F6FC] tabular-nums">
                {completionPercent}%
              </span>
            </div>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-semibold text-[#20283A] dark:text-[#F4F6FC] tabular-nums truncate">
                {completedTodayCount} of {totalTodayCount} done
              </div>
              <div className="text-[11px] text-[#7C8497] dark:text-[#AAB4C8] truncate">
                {totalTodayCount === 0
                  ? 'No tasks yet'
                  : completedTodayCount === totalTodayCount
                  ? 'All tasks completed!'
                  : 'Every small effort counts'}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Quick Actions Bar */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5">
        <button
          onClick={() => {
            setEditingTask(null);
            setActiveModal('task');
          }}
          className="flex items-center gap-2 sm:gap-2.5 p-2.5 sm:p-3 rounded-2xl bg-white dark:bg-[#202A3D] border border-slate-200/70 dark:border-slate-800/80 text-left hover:border-[#8297D8]/60 hover:shadow-xs transition-all group min-h-[48px] overflow-hidden"
        >
          <div className="w-8 h-8 rounded-xl bg-[#EAF0FC] dark:bg-[#23314A] text-[#8297D8] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <Plus className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold text-[#20283A] dark:text-[#F4F6FC] truncate">New Task</div>
            <div className="text-[10px] sm:text-[11px] text-[#7C8497] dark:text-[#AAB4C8] truncate">Schedule today</div>
          </div>
        </button>

        <button
          onClick={() => {
            setEditingHabit(null);
            setActiveModal('habit');
          }}
          className="flex items-center gap-2 sm:gap-2.5 p-2.5 sm:p-3 rounded-2xl bg-white dark:bg-[#202A3D] border border-slate-200/70 dark:border-slate-800/80 text-left hover:border-[#8297D8]/60 hover:shadow-xs transition-all group min-h-[48px] overflow-hidden"
        >
          <div className="w-8 h-8 rounded-xl bg-[#E7F1EA] dark:bg-[#1F362F] text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold text-[#20283A] dark:text-[#F4F6FC] truncate">Add Habit</div>
            <div className="text-[10px] sm:text-[11px] text-[#7C8497] dark:text-[#AAB4C8] truncate">Build routine</div>
          </div>
        </button>

        <button
          onClick={() => {
            setEditingNote(null);
            setActiveModal('note');
          }}
          className="flex items-center gap-2 sm:gap-2.5 p-2.5 sm:p-3 rounded-2xl bg-white dark:bg-[#202A3D] border border-slate-200/70 dark:border-slate-800/80 text-left hover:border-[#8297D8]/60 hover:shadow-xs transition-all group min-h-[48px] overflow-hidden"
        >
          <div className="w-8 h-8 rounded-xl bg-[#E9EAF8] dark:bg-[#262E44] text-[#8297D8] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <BookOpen className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold text-[#20283A] dark:text-[#F4F6FC] truncate">Create Note</div>
            <div className="text-[10px] sm:text-[11px] text-[#7C8497] dark:text-[#AAB4C8] truncate">Save thought</div>
          </div>
        </button>

        <button
          onClick={() => setIsLifeInboxOpen(true)}
          className="flex items-center gap-2 sm:gap-2.5 p-2.5 sm:p-3 rounded-2xl bg-white dark:bg-[#202A3D] border border-slate-200/70 dark:border-slate-800/80 text-left hover:border-[#8297D8]/60 hover:shadow-xs transition-all group min-h-[48px] overflow-hidden"
        >
          <div className="w-8 h-8 rounded-xl bg-[#F8EEE7] dark:bg-[#3C2D27] text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <Inbox className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold text-[#20283A] dark:text-[#F4F6FC] truncate">Life Inbox</div>
            <div className="text-[10px] sm:text-[11px] text-[#7C8497] dark:text-[#AAB4C8] truncate">Quick capture</div>
          </div>
        </button>
      </section>

      {/* 3. Overdue Alert banner (if any) */}
      {overdueTasks.length > 0 && (
        <section className="bg-rose-50/80 dark:bg-rose-950/20 border border-rose-200/80 dark:border-rose-900/60 rounded-2xl p-3.5 sm:p-4 flex items-start sm:items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-rose-100 dark:bg-rose-900/50 flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0 mt-0.5 sm:mt-0">
            <AlertCircle className="w-4.5 h-4.5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold text-rose-900 dark:text-rose-200 break-words">
              {overdueTasks.length} {overdueTasks.length === 1 ? 'task needs' : 'tasks need'} gentle attention
            </div>
            <div className="text-[11px] text-rose-700/90 dark:text-rose-300/80 leading-relaxed mt-0.5 break-words">
              Past due date. No pressure—reschedule or complete at your own pace.
            </div>
          </div>
        </section>
      )}

      {/* 4. Smart Daily Focus (Requirement 6) */}
      {smartFocusTasks.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Sparkles className="w-4 h-4 text-[#8297D8] shrink-0" />
              <h2 className="text-base font-semibold tracking-tight text-[#20283A] dark:text-[#F4F6FC] truncate">
                Smart Daily Focus
              </h2>
            </div>
            <span className="text-[11px] text-[#7C8497] dark:text-[#AAB4C8] shrink-0">
              Top 3 prioritized
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2.5">
            {smartFocusTasks.map(({ task, score, reasons }) => (
              <div
                key={task.id}
                className="bg-white dark:bg-[#202A3D] rounded-2xl p-3.5 sm:p-4 border border-slate-200/70 dark:border-slate-800/80 hover:border-[#8297D8]/60 transition-all flex items-start gap-3 shadow-[0_1px_3px_rgba(0,0,0,0.02)]"
              >
                {/* Complete button */}
                <button
                  onClick={() => toggleTaskCompletion(task.id)}
                  className="mt-0.5 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#7C8497] hover:text-[#8297D8] transition-colors shrink-0"
                  aria-label={`Mark ${task.title} as completed`}
                >
                  <Circle className="w-5 h-5 stroke-[2]" />
                </button>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-sm font-semibold text-[#20283A] dark:text-[#F4F6FC] break-words leading-snug">
                      {task.title}
                    </span>
                    <span className="text-[10px] font-mono tabular-nums text-[#8297D8] dark:text-[#B8C6ED] shrink-0 bg-[#EAF0FC] dark:bg-[#23314A] px-2 py-0.5 rounded-md font-semibold">
                      +{score}
                    </span>
                  </div>

                  {task.description && (
                    <p className="text-xs text-[#7C8497] dark:text-[#AAB4C8] mt-1 break-words line-clamp-2 leading-relaxed">
                      {task.description}
                    </p>
                  )}

                  {/* Reasons & metadata with unboxed clean typography */}
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-[11px] text-[#7C8497] dark:text-[#AAB4C8] mt-2">
                    <span className="text-[#8297D8] font-medium">{reasons[0]}</span>
                    <span aria-hidden="true">·</span>
                    <span>{task.category}</span>
                    {task.dueTime && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="flex items-center gap-1 font-mono">
                          <Clock className="w-3 h-3" />
                          {task.dueTime}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => handleEditTask(task)}
                  className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#7C8497] hover:text-[#20283A] dark:hover:text-[#F4F6FC] transition-colors shrink-0"
                  aria-label="Edit task"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 5. Today's Tasks & Priorities */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Calendar className="w-4 h-4 text-[#8297D8] shrink-0" />
            <h2 className="text-base font-semibold tracking-tight text-[#20283A] dark:text-[#F4F6FC] truncate">
              Today’s Priorities
            </h2>
          </div>
          <button
            onClick={() => {
              setEditingTask(null);
              setActiveModal('task');
            }}
            className="text-xs text-[#8297D8] font-semibold hover:underline flex items-center gap-1 shrink-0 min-h-[36px] px-2"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add task</span>
          </button>
        </div>

        {todayTasks.length === 0 ? (
          /* Friendly Empty State with Official Brand Symbol */
          <div className="bg-white dark:bg-[#202A3D] rounded-3xl p-6 sm:p-8 border border-slate-200/70 dark:border-slate-800/80 text-center space-y-3">
            <div className="flex justify-center">
              <TeiyaSymbol size={52} className="mx-auto" />
            </div>
            <h3 className="text-sm sm:text-base font-semibold text-[#20283A] dark:text-[#F4F6FC] break-words">
              Nothing scheduled yet. You can start with one small thing.
            </h3>
            <p className="text-xs text-[#7C8497] dark:text-[#AAB4C8] max-w-sm mx-auto leading-relaxed break-words">
              Teiya makes everyday life a little easier, one small step at a time. Plan your first priority whenever you're ready.
            </p>
            <button
              onClick={() => {
                setEditingTask(null);
                setActiveModal('task');
              }}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#8297D8] text-white text-xs font-semibold hover:bg-[#6e85cf] active:scale-98 transition-all shadow-xs min-h-[44px]"
            >
              <Plus className="w-4 h-4" />
              Create your first task
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {todayTasks.map((task) => {
              const isMenuOpen = activeTaskMenuId === task.id;

              return (
                <div
                  key={task.id}
                  className={`group relative bg-white dark:bg-[#202A3D] rounded-2xl p-3.5 sm:p-4 border transition-all ${
                    task.completed
                      ? 'border-slate-200/50 dark:border-slate-800/50 bg-slate-50/60 dark:bg-slate-900/40 opacity-75'
                      : 'border-slate-200/70 dark:border-slate-800/80 hover:border-[#8297D8]/60 shadow-[0_1px_3px_rgba(0,0,0,0.02)]'
                  } flex items-start gap-2.5 sm:gap-3`}
                >
                  {/* Completion Checkbox */}
                  <button
                    onClick={() => toggleTaskCompletion(task.id)}
                    className="mt-0.5 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#7C8497] hover:text-[#8297D8] transition-colors shrink-0"
                    aria-label={task.completed ? 'Mark task as incomplete' : 'Mark task as completed'}
                  >
                    {task.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 fill-emerald-50 dark:fill-emerald-950/40 stroke-[2.2]" />
                    ) : (
                      <Circle className="w-5 h-5 stroke-[2] group-hover:text-[#8297D8]" />
                    )}
                  </button>

                  {/* Task details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start gap-2">
                      <span
                        className={`text-sm font-semibold break-words leading-snug flex-1 ${
                          task.completed
                            ? 'line-through text-[#7C8497] dark:text-[#AAB4C8]'
                            : 'text-[#20283A] dark:text-[#F4F6FC]'
                        }`}
                      >
                        {task.title}
                      </span>
                      {task.isSample && (
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono shrink-0">
                          sample
                        </span>
                      )}
                    </div>

                    {task.description && (
                      <p className="text-xs text-[#7C8497] dark:text-[#AAB4C8] mt-1 break-words line-clamp-2 leading-relaxed">
                        {task.description}
                      </p>
                    )}

                    {/* Clean unboxed metadata */}
                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs text-[#7C8497] dark:text-[#AAB4C8] mt-2">
                      <span className={`text-[11px] font-semibold capitalize ${
                        task.priority === 'high' ? 'text-rose-500' : task.priority === 'medium' ? 'text-amber-500' : 'text-slate-400'
                      }`}>
                        {task.priority}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{task.category}</span>
                      {task.dueTime && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="flex items-center gap-1 font-mono text-[11px]">
                            <Clock className="w-3 h-3" />
                            {task.dueTime}
                          </span>
                        </>
                      )}
                      {task.recurrence !== 'none' && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="capitalize">{task.recurrence}</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Actions Menu */}
                  <div className="relative shrink-0">
                    <button
                      onClick={() => setActiveTaskMenuId(isMenuOpen ? null : task.id)}
                      className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#7C8497] hover:text-[#20283A] dark:hover:text-[#F4F6FC] transition-colors"
                      aria-label="Task options"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>

                    {isMenuOpen && (
                      <>
                        <div
                          className="fixed inset-0 z-20"
                          onClick={() => setActiveTaskMenuId(null)}
                        />
                        <div className="absolute right-0 top-9 z-30 w-36 bg-white dark:bg-[#151C2B] rounded-xl shadow-lg border border-slate-200 dark:border-slate-800 py-1 text-xs">
                          <button
                            onClick={() => handleEditTask(task)}
                            className="w-full px-3 py-2 text-left flex items-center gap-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-[#20283A] dark:text-[#F4F6FC]"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                            Edit Task
                          </button>
                          <button
                            onClick={() => handleDeleteTask(task.id)}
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
              );
            })}
          </div>
        )}
      </section>

      {/* 5b. Tasks Without Due Date (Anytime) */}
      {noDateTasks.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <CheckCircle2 className="w-4 h-4 text-[#8297D8] shrink-0" />
              <h2 className="text-base font-semibold tracking-tight text-[#20283A] dark:text-[#F4F6FC] truncate">
                Anytime & No Due Date
              </h2>
            </div>
            <span className="text-xs text-[#7C8497] dark:text-[#AAB4C8] font-mono tabular-nums shrink-0">
              ({noDateTasks.length})
            </span>
          </div>

          <div className="space-y-2">
            {noDateTasks.map((task) => {
              const isMenuOpen = activeTaskMenuId === task.id;

              return (
                <div
                  key={task.id}
                  className={`group relative bg-white dark:bg-[#202A3D] rounded-2xl p-3.5 sm:p-4 border transition-all ${
                    task.completed
                      ? 'border-slate-200/50 dark:border-slate-800/50 bg-slate-50/60 dark:bg-slate-900/40 opacity-75'
                      : 'border-slate-200/70 dark:border-slate-800/80 hover:border-[#8297D8]/60 shadow-[0_1px_3px_rgba(0,0,0,0.02)]'
                  } flex items-start gap-2.5 sm:gap-3`}
                >
                  {/* Completion Checkbox */}
                  <button
                    onClick={() => toggleTaskCompletion(task.id)}
                    className="mt-0.5 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#7C8497] hover:text-[#8297D8] transition-colors shrink-0"
                    aria-label={task.completed ? 'Mark task as incomplete' : 'Mark task as completed'}
                  >
                    {task.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 fill-emerald-50 dark:fill-emerald-950/40" />
                    ) : (
                      <Circle className="w-5 h-5 stroke-[2] group-hover:text-[#8297D8]" />
                    )}
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start gap-2">
                      <span
                        className={`text-sm font-semibold break-words leading-snug flex-1 ${
                          task.completed
                            ? 'line-through text-[#7C8497] dark:text-[#AAB4C8]'
                            : 'text-[#20283A] dark:text-[#F4F6FC]'
                        }`}
                      >
                        {task.title}
                      </span>
                    </div>

                    {task.description && (
                      <p className="text-xs text-[#7C8497] dark:text-[#AAB4C8] mt-1 break-words line-clamp-2 leading-relaxed">
                        {task.description}
                      </p>
                    )}

                    {/* Metadata */}
                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs text-[#7C8497] dark:text-[#AAB4C8] mt-2">
                      <span className={`text-[11px] font-semibold capitalize ${
                        task.priority === 'high' ? 'text-rose-500' : task.priority === 'medium' ? 'text-amber-500' : 'text-slate-400'
                      }`}>
                        {task.priority}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{task.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[11px] text-[#7C8497]">No due date</span>
                    </div>
                  </div>

                  {/* Actions Menu */}
                  <div className="relative shrink-0">
                    <button
                      onClick={() =>
                        setActiveTaskMenuId(isMenuOpen ? null : task.id)
                      }
                      className="min-w-[32px] min-h-[32px] rounded-lg flex items-center justify-center text-[#7C8497] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      aria-label="Task options"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>

                    {isMenuOpen && (
                      <>
                        <div
                          className="fixed inset-0 z-20"
                          onClick={() => setActiveTaskMenuId(null)}
                        />
                        <div className="absolute right-0 top-9 z-30 w-36 bg-white dark:bg-[#151C2B] rounded-xl shadow-lg border border-slate-200 dark:border-slate-800 py-1 text-xs">
                          <button
                            onClick={() => handleEditTask(task)}
                            className="w-full px-3 py-2 text-left flex items-center gap-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-[#20283A] dark:text-[#F4F6FC]"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                            Edit Task
                          </button>
                          <button
                            onClick={() => handleDeleteTask(task.id)}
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
              );
            })}
          </div>
        </section>
      )}

      {/* 6. Upcoming Today Reminders */}
      {todayReminders.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold tracking-tight text-[#20283A] dark:text-[#F4F6FC] truncate">
              Upcoming Reminders
            </h2>
            <span className="text-xs text-[#7C8497] dark:text-[#AAB4C8] shrink-0">
              {todayReminders.filter((r) => !r.completed).length} pending
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {todayReminders.map((reminder) => (
              <div
                key={reminder.id}
                className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                  reminder.completed
                    ? 'bg-slate-50 dark:bg-slate-900/40 border-slate-200/50 dark:border-slate-800/50 opacity-70'
                    : 'bg-white dark:bg-[#202A3D] border-slate-200/70 dark:border-slate-800/80 shadow-[0_1px_3px_rgba(0,0,0,0.02)]'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <button
                    onClick={() => toggleReminder(reminder.id)}
                    className="min-w-[32px] min-h-[32px] rounded-lg flex items-center justify-center text-[#7C8497] hover:text-[#8297D8] shrink-0"
                  >
                    {reminder.completed ? (
                      <Check className="w-4 h-4 text-emerald-500" />
                    ) : (
                      <Clock className="w-4 h-4 text-amber-500" />
                    )}
                  </button>
                  <div className="min-w-0 flex-1">
                    <div
                      className={`text-xs font-semibold break-words leading-tight ${
                        reminder.completed
                          ? 'line-through text-[#7C8497]'
                          : 'text-[#20283A] dark:text-[#F4F6FC]'
                      }`}
                    >
                      {reminder.title}
                    </div>
                    <div className="text-[11px] text-[#7C8497] dark:text-[#AAB4C8] font-mono mt-0.5 truncate">
                      {reminder.time} {reminder.repeating !== 'none' && `· repeats ${reminder.repeating}`}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 7. Daily Review gentle invitation banner */}
      <section className="bg-gradient-to-r from-[#E9EAF8] to-[#EAF0FC] dark:from-[#262E44] dark:to-[#23314A] rounded-3xl p-4 sm:p-5 border border-slate-200/60 dark:border-slate-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
        <div className="min-w-0">
          <span className="text-[11px] font-semibold text-[#8297D8] dark:text-[#B8C6ED] uppercase tracking-wider block">
            Daily Reflection
          </span>
          <h3 className="text-sm sm:text-base font-semibold text-[#20283A] dark:text-[#F4F6FC] mt-0.5 break-words">
            Take two quiet minutes for your Daily Review
          </h3>
          <p className="text-xs text-[#7C8497] dark:text-[#AAB4C8] mt-1 break-words leading-relaxed">
            A gentle evening ritual to reflect on small wins, release stress, and plan tomorrow.
          </p>
        </div>
        <button
          onClick={() => setIsDailyReviewOpen(true)}
          className="self-start sm:self-auto px-4 py-2.5 rounded-xl bg-white dark:bg-[#151C2B] text-xs font-semibold text-[#20283A] dark:text-[#F4F6FC] hover:bg-slate-50 dark:hover:bg-slate-800 shadow-xs transition-all shrink-0 min-h-[44px]"
        >
          Begin Review
        </button>
      </section>
    </div>
  );
};
