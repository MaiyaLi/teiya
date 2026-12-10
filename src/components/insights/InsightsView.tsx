import React, { useMemo } from 'react';
import {
  CheckCircle2,
  Calendar,
  Flame,
  TrendingUp,
  AlertCircle,
  BookOpen,
  Award,
  Sparkles,
  Smile,
  ChevronRight,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getFormattedDate } from '../../data/initialData';

export const InsightsView: React.FC = () => {
  const { tasks, habits, reflections, setIsDailyReviewOpen } = useApp();

  const todayStr = getFormattedDate(0);

  // Real data calculations
  const stats = useMemo(() => {
    const today = new Date();
    const currentWeekStart = new Date(today);
    currentWeekStart.setDate(today.getDate() - today.getDay() + (today.getDay() === 0 ? -6 : 1));
    const weekStartStr = currentWeekStart.toISOString().split('T')[0];

    const currentMonthPrefix = today.toISOString().slice(0, 7); // YYYY-MM

    // Completed today
    const completedToday = tasks.filter(
      (t) => t.completed && (t.completedAt?.startsWith(todayStr) || t.dueDate === todayStr)
    ).length;

    // Completed this week
    const completedThisWeek = tasks.filter(
      (t) => t.completed && ((t.dueDate && t.dueDate >= weekStartStr) || (t.completedAt && t.completedAt.split('T')[0] >= weekStartStr))
    ).length;

    // Completed this month
    const completedThisMonth = tasks.filter(
      (t) => t.completed && ((t.dueDate && t.dueDate.startsWith(currentMonthPrefix)) || (t.completedAt && t.completedAt.startsWith(currentMonthPrefix)))
    ).length;

    // Unfinished tasks
    const unfinished = tasks.filter((t) => !t.completed).length;

    // Overdue tasks
    const overdue = tasks.filter((t) => !t.completed && Boolean(t.dueDate) && t.dueDate! < todayStr).length;

    return {
      completedToday,
      completedThisWeek,
      completedThisMonth,
      unfinished,
      overdue,
    };
  }, [tasks, todayStr]);

  // Weekly Activity Chart Data (last 7 days completed tasks)
  const weeklyActivityData = useMemo(() => {
    const days: { dateStr: string; label: string; count: number; total: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const ds = d.toISOString().split('T')[0];
      const label = d.toLocaleDateString('en-US', { weekday: 'narrow' });

      const dayTasks = tasks.filter((t) => t.dueDate === ds);
      const doneCount = dayTasks.filter((t) => t.completed).length;

      days.push({
        dateStr: ds,
        label,
        count: doneCount,
        total: dayTasks.length,
      });
    }
    return days;
  }, [tasks]);

  const maxTaskCount = Math.max(...weeklyActivityData.map((d) => d.count), 1);

  // Habit analytics
  const habitAnalytics = useMemo(() => {
    if (habits.length === 0) return { active: 0, consistency: 0, bestHabit: null };

    let totalChecks = 0;
    let completedChecks = 0;

    // Check last 7 days
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const ds = d.toISOString().split('T')[0];

      habits.forEach((h) => {
        totalChecks++;
        if (h.completions[ds]) completedChecks++;
      });
    }

    const consistency = totalChecks > 0 ? Math.round((completedChecks / totalChecks) * 100) : 0;

    // Best habit by current streak
    const sorted = [...habits].sort((a, b) => b.currentStreak - a.currentStreak);
    const bestHabit = sorted[0];

    return {
      active: habits.length,
      consistency,
      bestHabit,
    };
  }, [habits]);

  return (
    <div className="space-y-5 sm:space-y-6 pb-6 pt-1 max-w-full overflow-hidden">
      {/* 1. Header & Daily Review CTA */}
      <section className="bg-white dark:bg-[#202A3D] rounded-3xl p-4 sm:p-5 border border-slate-200/70 dark:border-slate-800/80 shadow-[0_2px_12px_rgba(0,0,0,0.03)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <span className="text-[11px] font-semibold text-[#8297D8] uppercase tracking-wider block">
            Personal Progress
          </span>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#20283A] dark:text-[#F4F6FC] mt-0.5 break-words">
            Insights & Reflection
          </h1>
          <p className="text-xs text-[#7C8497] dark:text-[#AAB4C8] mt-0.5 break-words">
            Real data from your days. No vanity metrics or pressure.
          </p>
        </div>

        <button
          onClick={() => setIsDailyReviewOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-[#8297D8] text-white text-xs font-semibold hover:bg-[#6e85cf] transition-all flex items-center gap-1.5 self-start sm:self-auto shadow-xs shrink-0 min-h-[44px]"
        >
          <Sparkles className="w-4 h-4" />
          <span>Launch Daily Review</span>
        </button>
      </section>

      {/* 2. Productivity Overview KPI Strip */}
      <section className="grid grid-cols-2 sm:grid-cols-5 gap-2 sm:gap-2.5">
        <div className="p-3 sm:p-3.5 rounded-2xl bg-white dark:bg-[#202A3D] border border-slate-200/80 dark:border-slate-800 min-w-0">
          <div className="text-[10px] sm:text-[11px] text-[#7C8497] font-semibold uppercase tracking-wider truncate">Done Today</div>
          <div className="text-xl sm:text-2xl font-bold text-[#20283A] dark:text-[#F4F6FC] mt-0.5 sm:mt-1 tabular-nums truncate">
            {stats.completedToday}
          </div>
          <div className="text-[10px] text-emerald-500 font-medium mt-0.5 truncate">Daily pace</div>
        </div>

        <div className="p-3 sm:p-3.5 rounded-2xl bg-white dark:bg-[#202A3D] border border-slate-200/80 dark:border-slate-800 min-w-0">
          <div className="text-[10px] sm:text-[11px] text-[#7C8497] font-semibold uppercase tracking-wider truncate">This Week</div>
          <div className="text-xl sm:text-2xl font-bold text-[#20283A] dark:text-[#F4F6FC] mt-0.5 sm:mt-1 tabular-nums truncate">
            {stats.completedThisWeek}
          </div>
          <div className="text-[10px] text-[#8297D8] font-medium mt-0.5 truncate">Tasks resolved</div>
        </div>

        <div className="p-3 sm:p-3.5 rounded-2xl bg-white dark:bg-[#202A3D] border border-slate-200/80 dark:border-slate-800 min-w-0">
          <div className="text-[10px] sm:text-[11px] text-[#7C8497] font-semibold uppercase tracking-wider truncate">This Month</div>
          <div className="text-xl sm:text-2xl font-bold text-[#20283A] dark:text-[#F4F6FC] mt-0.5 sm:mt-1 tabular-nums truncate">
            {stats.completedThisMonth}
          </div>
          <div className="text-[10px] text-[#7C8497] font-medium mt-0.5 truncate">Accumulated</div>
        </div>

        <div className="p-3 sm:p-3.5 rounded-2xl bg-white dark:bg-[#202A3D] border border-slate-200/80 dark:border-slate-800 min-w-0">
          <div className="text-[10px] sm:text-[11px] text-[#7C8497] font-semibold uppercase tracking-wider truncate">Incomplete</div>
          <div className="text-xl sm:text-2xl font-bold text-[#20283A] dark:text-[#F4F6FC] mt-0.5 sm:mt-1 tabular-nums truncate">
            {stats.unfinished}
          </div>
          <div className="text-[10px] text-[#7C8497] font-medium mt-0.5 truncate">Planned ahead</div>
        </div>

        <div className="p-3 sm:p-3.5 rounded-2xl bg-white dark:bg-[#202A3D] border border-slate-200/80 dark:border-slate-800 col-span-2 sm:col-span-1 min-w-0">
          <div className="text-[10px] sm:text-[11px] text-rose-500 font-semibold uppercase tracking-wider truncate">Overdue</div>
          <div className="text-xl sm:text-2xl font-bold text-rose-600 dark:text-rose-400 mt-0.5 sm:mt-1 tabular-nums truncate">
            {stats.overdue}
          </div>
          <div className="text-[10px] text-rose-400 font-medium mt-0.5 truncate">Needs gentle care</div>
        </div>
      </section>

      {/* 3. Visual Charts Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Chart A: Weekly Task Completion Activity */}
        <div className="bg-white dark:bg-[#202A3D] rounded-3xl p-4 sm:p-5 border border-slate-200/80 dark:border-slate-800 space-y-4 overflow-hidden">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-[#20283A] dark:text-[#F4F6FC] truncate">
                7-Day Activity Rhythm
              </h3>
              <p className="text-xs text-[#7C8497] truncate">Tasks completed per day</p>
            </div>
            <Calendar className="w-4 h-4 text-[#8297D8] shrink-0" />
          </div>

          <div className="h-44 flex items-end justify-between gap-1 sm:gap-2 pt-6 pb-2 px-0.5 w-full">
            {weeklyActivityData.map((d) => {
              const heightPct = Math.round((d.count / maxTaskCount) * 100);
              const isToday = d.dateStr === todayStr;

              return (
                <div key={d.dateStr} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end min-w-0">
                  <span className="text-[9px] sm:text-[10px] font-bold text-[#20283A] dark:text-[#F4F6FC] tabular-nums leading-none">
                    {d.count > 0 ? d.count : ''}
                  </span>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-t-lg h-28 flex items-end justify-center p-0.5 sm:p-1 overflow-hidden">
                    <div
                      style={{ height: `${Math.max(heightPct, 6)}%` }}
                      className={`w-full rounded-md transition-all duration-500 ${
                        isToday
                          ? 'bg-[#8297D8]'
                          : d.count > 0
                          ? 'bg-[#B8C6ED] dark:bg-[#8297D8]/70'
                          : 'bg-slate-200 dark:bg-slate-700/40'
                      }`}
                    />
                  </div>
                  <span className={`text-[9px] sm:text-[10px] font-semibold uppercase leading-none truncate ${isToday ? 'text-[#8297D8] font-bold' : 'text-[#7C8497]'}`}>
                    {d.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Chart B: Habit Consistency & Routine Health */}
        <div className="bg-white dark:bg-[#202A3D] rounded-3xl p-4 sm:p-5 border border-slate-200/80 dark:border-slate-800 space-y-4 flex flex-col justify-between overflow-hidden">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-[#20283A] dark:text-[#F4F6FC] truncate">
                  Routine Consistency
                </h3>
                <p className="text-xs text-[#7C8497] truncate">Weekly habit adherence</p>
              </div>
              <Flame className="w-4 h-4 text-amber-500 shrink-0" />
            </div>

            <div className="mt-4 flex items-center gap-3.5">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-[#EAF0FC] dark:bg-[#23314A] flex items-center justify-center font-bold text-lg sm:text-xl text-[#8297D8] tabular-nums shrink-0">
                {habitAnalytics.consistency}%
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs sm:text-sm font-semibold text-[#20283A] dark:text-[#F4F6FC] break-words">
                  {habitAnalytics.consistency >= 70
                    ? 'Wonderful stability'
                    : habitAnalytics.consistency >= 40
                    ? 'Gentle progress building'
                    : 'A clean slate to restart'}
                </div>
                <p className="text-[11px] text-[#7C8497] mt-0.5 leading-relaxed break-words">
                  Missing one day never invalidates what you’ve built.
                </p>
              </div>
            </div>

            {habitAnalytics.bestHabit && (
              <div className="mt-4 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] text-[#7C8497] uppercase tracking-wider block truncate">
                    Highest Streak
                  </span>
                  <div className="text-xs font-semibold text-[#20283A] dark:text-[#F4F6FC] truncate">
                    {habitAnalytics.bestHabit.name}
                  </div>
                </div>
                <div className="text-xs font-bold text-amber-500 flex items-center gap-1 shrink-0">
                  <Flame className="w-3.5 h-3.5 fill-amber-400" />
                  <span>{habitAnalytics.bestHabit.currentStreak} days</span>
                </div>
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 text-[11px] text-[#7C8497] flex items-center justify-between gap-2">
            <span className="truncate">{habits.length} active tracked habits</span>
            <span className="shrink-0">Stored locally</span>
          </div>
        </div>
      </section>

      {/* 4. Past Daily Reflections Journal */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <BookOpen className="w-4 h-4 text-[#8297D8] shrink-0" />
            <h2 className="text-base font-semibold text-[#20283A] dark:text-[#F4F6FC] truncate">
              Reflections Journal
            </h2>
          </div>
          <span className="text-xs text-[#7C8497] shrink-0">
            {reflections.length} {reflections.length === 1 ? 'entry' : 'entries'}
          </span>
        </div>

        {reflections.length === 0 ? (
          <div className="bg-white dark:bg-[#202A3D] rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 text-center space-y-2">
            <Smile className="w-8 h-8 mx-auto text-[#8297D8]/60" />
            <div className="text-xs font-semibold text-[#20283A] dark:text-[#F4F6FC]">
              No reflections written yet
            </div>
            <p className="text-xs text-[#7C8497] max-w-sm mx-auto leading-relaxed">
              At the end of your day, spend two minutes recording what brought you calm and what you look forward to.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {reflections.map((ref) => (
              <div
                key={ref.id}
                className="bg-white dark:bg-[#202A3D] rounded-2xl p-4 border border-slate-200/80 dark:border-slate-800 space-y-2 overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.02)]"
              >
                <div className="flex items-center justify-between text-xs gap-2">
                  <span className="font-semibold text-[#8297D8] shrink-0">{ref.date}</span>
                  <span className="text-[#7C8497] text-[11px] truncate">
                    {ref.completedTasksCount} tasks done · {ref.habitCount} habits
                  </span>
                </div>

                {ref.calmMoment && (
                  <div>
                    <div className="text-[11px] font-semibold text-[#7C8497]">
                      Moment of calm:
                    </div>
                    <p className="text-xs text-[#20283A] dark:text-[#F4F6FC] italic break-words leading-relaxed">
                      "{ref.calmMoment}"
                    </p>
                  </div>
                )}

                {ref.tomorrowFocus && (
                  <div>
                    <div className="text-[11px] font-semibold text-[#7C8497]">
                      Focus for tomorrow:
                    </div>
                    <p className="text-xs text-[#20283A] dark:text-[#F4F6FC] break-words leading-relaxed">
                      {ref.tomorrowFocus}
                    </p>
                  </div>
                )}

                {ref.notes && (
                  <p className="text-xs text-[#7C8497] dark:text-[#AAB4C8] pt-1.5 border-t border-slate-100 dark:border-slate-800 break-words leading-relaxed">
                    {ref.notes}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
