import React, { useState, useMemo, useRef } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Circle,
  Clock,
  Repeat,
  Calendar as CalendarIcon,
  Tag,
  AlertCircle,
  MoreVertical,
  Edit2,
  Trash2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getFormattedDate } from '../../data/initialData';
import { Task, TaskPriority } from '../../types';
import { TeiyaSymbol } from '../common/TeiyaSymbol';

export const PlannerView: React.FC = () => {
  const {
    tasks,
    toggleTaskCompletion,
    deleteTask,
    setActiveModal,
    setEditingTask,
  } = useApp();

  // Calendar view mode: 'daily' | 'weekly' | 'monthly' | 'nodate'
  const [viewMode, setViewMode] = useState<'daily' | 'weekly' | 'monthly' | 'nodate'>('weekly');
  const [selectedDate, setSelectedDate] = useState<string>(getFormattedDate(0));
  const [currentPivotDate, setCurrentPivotDate] = useState<Date>(new Date());

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedPriority, setSelectedPriority] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<'all' | 'active' | 'completed'>('all');
  const [activeTaskMenuId, setActiveTaskMenuId] = useState<string | null>(null);

  // Categories list
  const categories = useMemo(() => {
    const defaultCats = ['Personal', 'Work', 'Health', 'Finance', 'Shopping', 'School', 'Other'];
    const customCats = tasks.map((t) => t.category).filter((c) => !defaultCats.includes(c));
    return ['all', ...defaultCats, ...Array.from(new Set(customCats))];
  }, [tasks]);

  // Safe local date formatting & parsing helpers
  const formatDateToYYYYMMDD = (d: Date): string => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const parseYYYYMMDD = (str: string): Date => {
    const [y, m, d] = str.split('-').map(Number);
    return new Date(y, m - 1, d, 12, 0, 0);
  };

  // Navigate dates
  const handlePrev = () => {
    if (viewMode === 'daily') {
      const newDate = new Date(currentPivotDate.getFullYear(), currentPivotDate.getMonth(), currentPivotDate.getDate() - 1);
      setCurrentPivotDate(newDate);
      setSelectedDate(formatDateToYYYYMMDD(newDate));
    } else if (viewMode === 'weekly') {
      const newDate = new Date(currentPivotDate.getFullYear(), currentPivotDate.getMonth(), currentPivotDate.getDate() - 7);
      setCurrentPivotDate(newDate);
      setSelectedDate(formatDateToYYYYMMDD(newDate));
    } else {
      const newDate = new Date(currentPivotDate.getFullYear(), currentPivotDate.getMonth() - 1, 1);
      setCurrentPivotDate(newDate);
      setSelectedDate(formatDateToYYYYMMDD(newDate));
    }
  };

  const handleNext = () => {
    if (viewMode === 'daily') {
      const newDate = new Date(currentPivotDate.getFullYear(), currentPivotDate.getMonth(), currentPivotDate.getDate() + 1);
      setCurrentPivotDate(newDate);
      setSelectedDate(formatDateToYYYYMMDD(newDate));
    } else if (viewMode === 'weekly') {
      const newDate = new Date(currentPivotDate.getFullYear(), currentPivotDate.getMonth(), currentPivotDate.getDate() + 7);
      setCurrentPivotDate(newDate);
      setSelectedDate(formatDateToYYYYMMDD(newDate));
    } else {
      const newDate = new Date(currentPivotDate.getFullYear(), currentPivotDate.getMonth() + 1, 1);
      setCurrentPivotDate(newDate);
      setSelectedDate(formatDateToYYYYMMDD(newDate));
    }
  };

  const handleGoToday = () => {
    const today = new Date();
    setCurrentPivotDate(today);
    setSelectedDate(formatDateToYYYYMMDD(today));
  };

  // Synchronized date selection: updates selectedDate and pivots month if navigating across months
  const handleSelectDate = (dateStr: string) => {
    setSelectedDate(dateStr);
    const target = parseYYYYMMDD(dateStr);
    if (
      target.getFullYear() !== currentPivotDate.getFullYear() ||
      target.getMonth() !== currentPivotDate.getMonth()
    ) {
      // Switch calendar pivot month to match the selected date's month
      setCurrentPivotDate(new Date(target.getFullYear(), target.getMonth(), 1));
    }
  };

  // Touch gesture swipe handling for smooth month/week navigation
  const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const [slideTransition, setSlideTransition] = useState<string>('');

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
      time: Date.now(),
    };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current || e.changedTouches.length === 0) return;
    const deltaX = e.changedTouches[0].clientX - touchStartRef.current.x;
    const deltaY = e.changedTouches[0].clientY - touchStartRef.current.y;
    const deltaTime = Date.now() - touchStartRef.current.time;
    touchStartRef.current = null;

    // Detect horizontal swipes: threshold >= 45px, duration < 650ms, predominantly horizontal
    if (deltaTime < 650 && Math.abs(deltaX) >= 45 && Math.abs(deltaX) > Math.abs(deltaY) * 1.5) {
      if (deltaX < 0) {
        // Swiped left -> Next month/period
        setSlideTransition('translate-x-[-6px] opacity-85');
        handleNext();
      } else {
        // Swiped right -> Previous month/period
        setSlideTransition('translate-x-[6px] opacity-85');
        handlePrev();
      }
      setTimeout(() => setSlideTransition(''), 200);
    }
  };

  // Generate Week Days for weekly view
  const weekDays = useMemo(() => {
    const curr = new Date(currentPivotDate);
    const dayOfWeek = curr.getDay(); // 0 is Sunday, 1 is Monday...
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(curr.getFullYear(), curr.getMonth(), curr.getDate() + diffToMonday);
    const days: { dateStr: string; dayName: string; dayNumber: number; isToday: boolean }[] = [];
    const todayStr = formatDateToYYYYMMDD(new Date());

    for (let i = 0; i < 7; i++) {
      const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
      const dateStr = formatDateToYYYYMMDD(d);
      const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
      days.push({
        dateStr,
        dayName,
        dayNumber: d.getDate(),
        isToday: dateStr === todayStr,
      });
    }
    return days;
  }, [currentPivotDate]);

  // Generate Month Days for monthly view
  const monthData = useMemo(() => {
    const year = currentPivotDate.getFullYear();
    const month = currentPivotDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const daysInMonth = lastDay.getDate();
    // Monday as starting index (0 for Monday, 1 for Tuesday, ..., 6 for Sunday)
    const startDayOffset = (firstDay.getDay() + 6) % 7;

    const days: { dateStr: string; dayNumber: number; isCurrentMonth: boolean; isToday: boolean }[] = [];
    const todayStr = formatDateToYYYYMMDD(new Date());

    // Padding from previous month
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = startDayOffset - 1; i >= 0; i--) {
      const dayNum = prevMonthLastDay - i;
      const d = new Date(year, month - 1, dayNum);
      const ds = formatDateToYYYYMMDD(d);
      days.push({ dateStr: ds, dayNumber: dayNum, isCurrentMonth: false, isToday: ds === todayStr });
    }

    // Current month days
    for (let i = 1; i <= daysInMonth; i++) {
      const d = new Date(year, month, i);
      const ds = formatDateToYYYYMMDD(d);
      days.push({ dateStr: ds, dayNumber: i, isCurrentMonth: true, isToday: ds === todayStr });
    }

    // Next month padding to complete weekly rows
    const totalCells = Math.ceil(days.length / 7) * 7;
    const remaining = totalCells - days.length;
    for (let i = 1; i <= remaining; i++) {
      const d = new Date(year, month + 1, i);
      const ds = formatDateToYYYYMMDD(d);
      days.push({ dateStr: ds, dayNumber: i, isCurrentMonth: false, isToday: ds === todayStr });
    }

    return days;
  }, [currentPivotDate]);

  // Count tasks per date
  const tasksCountByDate = useMemo(() => {
    const map: Record<string, { total: number; completed: number }> = {};
    tasks.forEach((t) => {
      if (!t.dueDate) return;
      if (!map[t.dueDate]) {
        map[t.dueDate] = { total: 0, completed: 0 };
      }
      map[t.dueDate].total++;
      if (t.completed) map[t.dueDate].completed++;
    });
    return map;
  }, [tasks]);

  // Filter tasks based on view mode and filters
  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      // Date filtering:
      if (viewMode === 'nodate') {
        if (t.dueDate) return false;
      } else if (viewMode === 'daily') {
        if (t.dueDate !== selectedDate) return false;
      } else if (viewMode === 'weekly') {
        const weekDates = weekDays.map((d) => d.dateStr);
        if (!weekDates.includes(t.dueDate || '') && t.dueDate !== selectedDate) return false;
      } else if (viewMode === 'monthly') {
        if (t.dueDate !== selectedDate) return false;
      }

      // Category filter
      if (selectedCategory !== 'all' && t.category !== selectedCategory) return false;

      // Priority filter
      if (selectedPriority !== 'all' && t.priority !== selectedPriority) return false;

      // Status filter
      if (selectedStatus === 'active' && t.completed) return false;
      if (selectedStatus === 'completed' && !t.completed) return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = t.title.toLowerCase().includes(q);
        const matchesDesc = t.description?.toLowerCase().includes(q);
        if (!matchesTitle && !matchesDesc) return false;
      }

      return true;
    });
  }, [tasks, viewMode, selectedDate, weekDays, selectedCategory, selectedPriority, selectedStatus, searchQuery]);

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setActiveModal('task');
    setActiveTaskMenuId(null);
  };

  const currentMonthTitle = currentPivotDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="space-y-5 pb-6 pt-1 max-w-full overflow-hidden">
      {/* 1. Planner Header & Navigation Controls */}
      <section data-calendar-swipe="true" className="bg-white dark:bg-[#202A3D] rounded-3xl p-4 sm:p-5 border border-slate-200/70 dark:border-slate-800/80 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#20283A] dark:text-[#F4F6FC]">
              Planner & Calendar
            </h1>
            <p className="text-xs text-[#7C8497] dark:text-[#AAB4C8] mt-0.5">
              Navigate your time with clarity and calm.
            </p>
          </div>

          {/* View mode segmented tabs */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl self-start sm:self-auto shrink-0">
            <button
              onClick={() => setViewMode('daily')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                viewMode === 'daily'
                  ? 'bg-white dark:bg-[#202A3D] text-[#20283A] dark:text-[#F4F6FC] shadow-xs'
                  : 'text-[#7C8497] dark:text-[#AAB4C8] hover:text-[#20283A]'
              }`}
            >
              Day
            </button>
            <button
              onClick={() => setViewMode('weekly')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                viewMode === 'weekly'
                  ? 'bg-white dark:bg-[#202A3D] text-[#20283A] dark:text-[#F4F6FC] shadow-xs'
                  : 'text-[#7C8497] dark:text-[#AAB4C8] hover:text-[#20283A]'
              }`}
            >
              Week
            </button>
            <button
              onClick={() => setViewMode('monthly')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                viewMode === 'monthly'
                  ? 'bg-white dark:bg-[#202A3D] text-[#20283A] dark:text-[#F4F6FC] shadow-xs'
                  : 'text-[#7C8497] dark:text-[#AAB4C8] hover:text-[#20283A]'
              }`}
            >
              Month
            </button>
            <button
              onClick={() => setViewMode('nodate')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                viewMode === 'nodate'
                  ? 'bg-white dark:bg-[#202A3D] text-[#20283A] dark:text-[#F4F6FC] shadow-xs'
                  : 'text-[#7C8497] dark:text-[#AAB4C8] hover:text-[#20283A]'
              }`}
            >
              No Date
            </button>
          </div>
        </div>

        {/* Date Navigator Bar */}
        {viewMode !== 'nodate' && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/80">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xs sm:text-sm font-semibold text-[#20283A] dark:text-[#F4F6FC] truncate">
              {viewMode === 'daily'
                ? new Date(selectedDate + 'T12:00:00').toLocaleDateString('en-US', {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                  })
                : currentMonthTitle}
            </span>
            <button
              onClick={handleGoToday}
              className="text-[11px] px-2 py-0.5 rounded-md bg-[#E9EAF8] dark:bg-[#262E44] text-[#8297D8] font-semibold hover:bg-[#8297D8] hover:text-white transition-colors shrink-0"
            >
              Today
            </button>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={handlePrev}
              className="min-w-[36px] min-h-[36px] rounded-xl flex items-center justify-center text-[#7C8497] hover:text-[#20283A] dark:hover:text-[#F4F6FC] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Previous period"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleNext}
              className="min-w-[36px] min-h-[36px] rounded-xl flex items-center justify-center text-[#7C8497] hover:text-[#20283A] dark:hover:text-[#F4F6FC] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Next period"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
        )}

        {/* Week View Strip */}
        {viewMode === 'weekly' && (
          <div
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className={`grid grid-cols-7 gap-1 sm:gap-1.5 pt-1 w-full transition-transform duration-200 ease-out select-none ${slideTransition}`}
          >
            {weekDays.map((day) => {
              const isSelected = selectedDate === day.dateStr;
              const counts = tasksCountByDate[day.dateStr];

              return (
                <button
                  key={day.dateStr}
                  onClick={() => handleSelectDate(day.dateStr)}
                  className={`flex flex-col items-center py-2 px-0.5 sm:px-1 rounded-2xl transition-all duration-150 min-h-[52px] sm:min-h-[58px] min-w-0 ${
                    isSelected
                      ? 'bg-[#8297D8] text-white shadow-xs'
                      : day.isToday
                      ? 'bg-[#EAF0FC] dark:bg-[#23314A] text-[#8297D8]'
                      : 'hover:bg-slate-100 dark:hover:bg-slate-800/60 text-[#20283A] dark:text-[#F4F6FC]'
                  }`}
                >
                  <span className={`text-[10px] sm:text-[11px] font-medium leading-none truncate max-w-full ${
                    isSelected ? 'text-white/90' : 'text-[#7C8497] dark:text-[#AAB4C8]'
                  }`}>
                    {day.dayName}
                  </span>
                  <span className="text-xs sm:text-sm font-bold mt-1 leading-none tabular-nums">
                    {day.dayNumber}
                  </span>
                  {counts && counts.total > 0 && (
                    <span
                      className={`w-1.5 h-1.5 rounded-full mt-1 shrink-0 ${
                        isSelected
                          ? 'bg-white'
                          : counts.completed === counts.total
                          ? 'bg-emerald-500'
                          : 'bg-[#8297D8]'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Month View Grid */}
        {viewMode === 'monthly' && (
          <div
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className={`space-y-1.5 pt-1 w-full transition-transform duration-200 ease-out select-none ${slideTransition}`}
          >
            {/* Weekday headers */}
            <div className="grid grid-cols-7 text-center text-[10px] sm:text-[11px] font-semibold text-[#7C8497] pb-1">
              <span>M</span>
              <span>T</span>
              <span>W</span>
              <span>T</span>
              <span>F</span>
              <span>S</span>
              <span>S</span>
            </div>
            {/* Days grid */}
            <div className="grid grid-cols-7 gap-1">
              {monthData.map((d, index) => {
                const isSelected = selectedDate === d.dateStr;
                const counts = tasksCountByDate[d.dateStr];

                return (
                  <button
                    key={`${d.dateStr}-${index}`}
                    onClick={() => handleSelectDate(d.dateStr)}
                    className={`h-9 sm:h-10 rounded-xl flex flex-col items-center justify-center relative transition-all min-w-0 ${
                      isSelected
                        ? 'bg-[#8297D8] text-white font-bold shadow-xs'
                        : d.isToday
                        ? 'border border-[#8297D8] text-[#8297D8] font-semibold'
                        : d.isCurrentMonth
                        ? 'text-[#20283A] dark:text-[#F4F6FC] hover:bg-slate-100 dark:hover:bg-slate-800'
                        : 'text-slate-300 dark:text-slate-600 hover:text-slate-500'
                    }`}
                  >
                    <span className="text-[11px] sm:text-xs tabular-nums leading-none">{d.dayNumber}</span>
                    {counts && counts.total > 0 && (
                      <span
                        className={`w-1 h-1 rounded-full absolute bottom-1 ${
                          isSelected ? 'bg-white' : 'bg-[#8297D8]'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* 2. Filter & Search Controls */}
      <section className="space-y-2.5">
        <div className="flex flex-col sm:flex-row gap-2">
          {/* Search box */}
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#7C8497]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-white dark:bg-[#202A3D] border border-slate-200 dark:border-slate-800 text-xs text-[#20283A] dark:text-[#F4F6FC] placeholder:text-[#7C8497] focus:outline-none focus:ring-2 focus:ring-[#8297D8]"
            />
          </div>

          {/* Quick status tabs */}
          <div className="flex items-center gap-1 bg-white dark:bg-[#202A3D] border border-slate-200 dark:border-slate-800 p-1 rounded-xl text-xs self-start sm:self-auto shrink-0">
            <button
              onClick={() => setSelectedStatus('all')}
              className={`px-3 py-1.5 rounded-lg transition-colors font-medium ${
                selectedStatus === 'all'
                  ? 'bg-slate-100 dark:bg-slate-800 text-[#20283A] dark:text-[#F4F6FC]'
                  : 'text-[#7C8497]'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setSelectedStatus('active')}
              className={`px-3 py-1.5 rounded-lg transition-colors font-medium ${
                selectedStatus === 'active'
                  ? 'bg-slate-100 dark:bg-slate-800 text-[#20283A] dark:text-[#F4F6FC]'
                  : 'text-[#7C8497]'
              }`}
            >
              Active
            </button>
            <button
              onClick={() => setSelectedStatus('completed')}
              className={`px-3 py-1.5 rounded-lg transition-colors font-medium ${
                selectedStatus === 'completed'
                  ? 'bg-slate-100 dark:bg-slate-800 text-[#20283A] dark:text-[#F4F6FC]'
                  : 'text-[#7C8497]'
              }`}
            >
              Done
            </button>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
          <span className="text-[11px] text-[#7C8497] shrink-0 mr-1 flex items-center gap-1 font-medium">
            <Filter className="w-3 h-3" />
            Category:
          </span>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1.5 rounded-lg text-xs transition-colors shrink-0 ${
                selectedCategory === cat
                  ? 'bg-[#8297D8] text-white font-semibold'
                  : 'bg-white dark:bg-[#202A3D] text-[#7C8497] dark:text-[#AAB4C8] hover:text-[#20283A] border border-slate-200/60 dark:border-slate-800'
              }`}
            >
              {cat === 'all' ? 'All' : cat}
            </button>
          ))}
        </div>
      </section>

      {/* 3. Task List for Selected Date / Period */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <h2 className="text-base font-semibold text-[#20283A] dark:text-[#F4F6FC] truncate">
              {viewMode === 'nodate'
                ? 'Tasks with no due date'
                : viewMode === 'weekly'
                ? `Tasks for week of ${currentMonthTitle}`
                : `Tasks for ${selectedDate}`}
            </h2>
            <span className="text-xs text-[#7C8497] dark:text-[#AAB4C8] font-mono tabular-nums shrink-0">
              ({filteredTasks.length})
            </span>
          </div>

          <button
            onClick={() => {
              setEditingTask({
                id: '',
                title: '',
                description: '',
                category: 'Personal',
                priority: 'medium',
                startDate: viewMode === 'nodate' ? undefined : selectedDate,
                dueDate: viewMode === 'nodate' ? undefined : selectedDate,
                completed: false,
                createdAt: '',
                updatedAt: '',
                recurrence: 'none',
              });
              setActiveModal('task');
            }}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#8297D8] text-white text-xs font-semibold hover:bg-[#6e85cf] transition-all shadow-xs shrink-0 min-h-[36px]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add task</span>
          </button>
        </div>

        {filteredTasks.length === 0 ? (
          <div className="bg-white dark:bg-[#202A3D] rounded-3xl p-6 sm:p-8 border border-slate-200/70 dark:border-slate-800/80 text-center space-y-2.5">
            <div className="flex justify-center">
              <TeiyaSymbol size={44} className="mx-auto" />
            </div>
            <div className="text-sm font-semibold text-[#20283A] dark:text-[#F4F6FC]">
              {viewMode === 'nodate'
                ? 'No tasks without a due date.'
                : 'No tasks match this date or filter.'}
            </div>
            <p className="text-xs text-[#7C8497] dark:text-[#AAB4C8] max-w-xs mx-auto leading-relaxed">
              {viewMode === 'nodate'
                ? 'All your tasks currently have scheduled dates, or you can add an anytime task.'
                : 'Enjoy the open space in your schedule or add a new plan for this day.'}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {filteredTasks.map((task) => {
              const isMenuOpen = activeTaskMenuId === task.id;

              return (
                <div
                  key={task.id}
                  className={`group relative bg-white dark:bg-[#202A3D] rounded-2xl p-3.5 sm:p-4 border transition-all ${
                    task.completed
                      ? 'border-slate-200/50 dark:border-slate-800/50 bg-slate-50/60 dark:bg-slate-900/40 opacity-70'
                      : 'border-slate-200/70 dark:border-slate-800/80 hover:border-[#8297D8]/60 shadow-[0_1px_3px_rgba(0,0,0,0.02)]'
                  } flex items-start gap-2.5 sm:gap-3`}
                >
                  <button
                    onClick={() => toggleTaskCompletion(task.id)}
                    className="mt-0.5 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#7C8497] hover:text-[#8297D8] transition-colors shrink-0"
                    aria-label={task.completed ? 'Mark incomplete' : 'Mark complete'}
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
                            ? 'line-through text-[#7C8497]'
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

                    {/* Unboxed metadata line */}
                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs text-[#7C8497] dark:text-[#AAB4C8] mt-2">
                      <span
                        className={`text-[11px] font-semibold capitalize ${
                          task.priority === 'high'
                            ? 'text-rose-500'
                            : task.priority === 'medium'
                            ? 'text-amber-500'
                            : 'text-slate-400'
                        }`}
                      >
                        {task.priority}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{task.category}</span>
                      <span aria-hidden="true">·</span>
                      {task.dueDate ? (
                        <span className="font-mono text-[11px]">{task.dueDate}</span>
                      ) : (
                        <span className="text-[11px] text-[#7C8497]">No due date</span>
                      )}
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
                          <span className="flex items-center gap-1 capitalize">
                            <Repeat className="w-3 h-3" />
                            {task.recurrence}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Actions Dropdown */}
                  <div className="relative shrink-0">
                    <button
                      onClick={() => setActiveTaskMenuId(isMenuOpen ? null : task.id)}
                      className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#7C8497] hover:text-[#20283A] dark:hover:text-[#F4F6FC] transition-colors"
                      aria-label="Options"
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
                            onClick={() => {
                              deleteTask(task.id);
                              setActiveTaskMenuId(null);
                            }}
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
    </div>
  );
};
