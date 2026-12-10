import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, Repeat, Tag, Flag } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Task, TaskPriority, RecurrenceRule } from '../../types';
import { getFormattedDate } from '../../data/initialData';

export const TaskModal: React.FC = () => {
  const { activeModal, setActiveModal, editingTask, setEditingTask, addTask, updateTask } = useApp();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Personal');
  const [customCategory, setCustomCategory] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [startDate, setStartDate] = useState(getFormattedDate(0));
  const [dueDate, setDueDate] = useState(getFormattedDate(0));
  const [hasDueDate, setHasDueDate] = useState(true);
  const [dueTime, setDueTime] = useState('12:00');
  const [hasDueTime, setHasDueTime] = useState(false);
  const [recurrence, setRecurrence] = useState<RecurrenceRule>('none');

  useEffect(() => {
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description || '');
      setCategory(editingTask.category);
      setPriority(editingTask.priority);
      setStartDate(editingTask.startDate || getFormattedDate(0));
      if (editingTask.dueDate && editingTask.dueDate.trim()) {
        setDueDate(editingTask.dueDate);
        setHasDueDate(true);
      } else {
        setDueDate('');
        setHasDueDate(false);
      }
      if (editingTask.dueTime && editingTask.dueDate) {
        setDueTime(editingTask.dueTime);
        setHasDueTime(true);
      } else {
        setHasDueTime(false);
      }
      setRecurrence(editingTask.recurrence || 'none');
    } else {
      setTitle('');
      setDescription('');
      setCategory('Personal');
      setCustomCategory('');
      setPriority('medium');
      setStartDate(getFormattedDate(0));
      setDueDate(getFormattedDate(0));
      setHasDueDate(true);
      setDueTime('12:00');
      setHasDueTime(false);
      setRecurrence('none');
    }
  }, [editingTask, activeModal]);

  if (activeModal !== 'task') return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const finalCategory = category === 'Custom' && customCategory.trim() ? customCategory.trim() : category;
    const finalDueDate = hasDueDate && dueDate.trim() ? dueDate.trim() : undefined;
    const finalDueTime = finalDueDate && hasDueTime ? dueTime : undefined;

    if (editingTask && editingTask.id) {
      updateTask(editingTask.id, {
        title: title.trim(),
        description: description.trim(),
        category: finalCategory,
        priority,
        startDate: startDate || undefined,
        dueDate: finalDueDate,
        dueTime: finalDueTime,
        recurrence,
      });
    } else {
      addTask({
        title: title.trim(),
        description: description.trim(),
        category: finalCategory,
        priority,
        startDate: startDate || undefined,
        dueDate: finalDueDate,
        dueTime: finalDueTime,
        completed: false,
        recurrence,
      });
    }

    setEditingTask(null);
    setActiveModal('none');
  };

  const handleClose = () => {
    setEditingTask(null);
    setActiveModal('none');
  };

  const CATEGORIES = ['Personal', 'Work', 'Health', 'Finance', 'Shopping', 'School', 'Other', 'Custom'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#151C2B] rounded-3xl w-full max-w-md max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between shrink-0">
          <div className="min-w-0 pr-2">
            <h2 className="text-sm sm:text-base font-bold text-[#20283A] dark:text-[#F4F6FC] truncate">
              {editingTask && editingTask.id ? 'Edit Task' : 'New Priority'}
            </h2>
            <p className="text-[11px] text-[#7C8497] dark:text-[#AAB4C8] truncate">
              One gentle step at a time
            </p>
          </div>
          <button
            onClick={handleClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#7C8497] hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0 transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#20283A] dark:text-[#F4F6FC] mb-1">
              Task Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What needs care?"
              className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[#20283A] dark:text-[#F4F6FC] focus:outline-none focus:ring-2 focus:ring-[#8297D8]"
              required
              autoFocus
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#20283A] dark:text-[#F4F6FC] mb-1">
              Description / Notes (Optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              placeholder="Add gentle context or details..."
              className="w-full px-3.5 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[#20283A] dark:text-[#F4F6FC] focus:outline-none focus:ring-2 focus:ring-[#8297D8] resize-y min-h-[56px]"
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-semibold text-[#20283A] dark:text-[#F4F6FC] mb-1.5">
              Category
            </label>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-2.5 py-1 rounded-lg text-xs transition-colors ${
                    category === cat
                      ? 'bg-[#8297D8] text-white font-medium shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-[#7C8497] dark:text-[#AAB4C8] hover:text-[#20283A]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            {category === 'Custom' && (
              <input
                type="text"
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                placeholder="Enter custom category name..."
                className="mt-2 w-full px-3 py-1.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[#20283A] dark:text-[#F4F6FC]"
              />
            )}
          </div>

          {/* Priority */}
          <div>
            <label className="block text-xs font-semibold text-[#20283A] dark:text-[#F4F6FC] mb-1.5">
              Priority
            </label>
            <div className="grid grid-cols-3 gap-1.5 sm:gap-2 text-xs">
              {(['low', 'medium', 'high'] as TaskPriority[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  className={`py-2 px-1 rounded-xl text-xs font-medium capitalize transition-all border text-center truncate ${
                    priority === p
                      ? p === 'high'
                        ? 'bg-rose-50 border-rose-400 text-rose-600 dark:bg-rose-950/40 font-semibold'
                        : p === 'medium'
                        ? 'bg-amber-50 border-amber-400 text-amber-600 dark:bg-amber-950/40 font-semibold'
                        : 'bg-slate-100 border-slate-400 text-slate-700 dark:bg-slate-800 dark:text-slate-200 font-semibold'
                      : 'border-slate-200 dark:border-slate-800 text-[#7C8497]'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Due Date & Time (Responsive grid for small viewports) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-[#20283A] dark:text-[#F4F6FC]">
                  Due Date
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer text-[11px] text-[#7C8497] select-none">
                  <input
                    type="checkbox"
                    checked={!hasDueDate}
                    onChange={(e) => {
                      const noDate = e.target.checked;
                      setHasDueDate(!noDate);
                      if (noDate) {
                        setDueDate('');
                        setHasDueTime(false);
                      } else {
                        setDueDate(getFormattedDate(0));
                      }
                    }}
                    className="rounded text-[#8297D8] focus:ring-0"
                  />
                  <span>No due date</span>
                </label>
              </div>
              <input
                type="date"
                value={hasDueDate ? dueDate : ''}
                disabled={!hasDueDate}
                onChange={(e) => {
                  const val = e.target.value;
                  setDueDate(val);
                  if (!val) {
                    setHasDueDate(false);
                  }
                }}
                className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[#20283A] dark:text-[#F4F6FC] disabled:opacity-40 disabled:cursor-not-allowed"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className={`text-xs font-semibold ${!hasDueDate ? 'text-slate-400 dark:text-slate-600' : 'text-[#20283A] dark:text-[#F4F6FC]'}`}>
                  Due Time
                </label>
                <label className={`flex items-center gap-1.5 text-[11px] select-none ${!hasDueDate ? 'opacity-40 cursor-not-allowed text-slate-400' : 'cursor-pointer text-[#7C8497]'}`}>
                  <input
                    type="checkbox"
                    checked={hasDueTime && hasDueDate}
                    disabled={!hasDueDate}
                    onChange={(e) => setHasDueTime(e.target.checked)}
                    className="rounded text-[#8297D8] focus:ring-0"
                  />
                  <span>Specify time</span>
                </label>
              </div>
              <input
                type="time"
                value={hasDueTime && hasDueDate ? dueTime : ''}
                disabled={!hasDueTime || !hasDueDate}
                onChange={(e) => setDueTime(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[#20283A] dark:text-[#F4F6FC] disabled:opacity-40 disabled:cursor-not-allowed"
              />
            </div>
          </div>

          {/* Recurrence (Daily, Weekly, Monthly) */}
          <div>
            <label className="block text-xs font-semibold text-[#20283A] dark:text-[#F4F6FC] mb-1.5">
              Recurrence
            </label>
            <div className="grid grid-cols-4 gap-1 sm:gap-1.5 text-[11px] sm:text-xs">
              {(['none', 'daily', 'weekly', 'monthly'] as RecurrenceRule[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRecurrence(r)}
                  className={`py-1.5 px-0.5 rounded-xl capitalize transition-colors text-center truncate ${
                    recurrence === r
                      ? 'bg-[#8297D8] text-white font-semibold'
                      : 'bg-slate-100 dark:bg-slate-800 text-[#7C8497] hover:text-[#20283A]'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="pt-2 flex items-center gap-2">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-[#7C8497] hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-2 py-2.5 rounded-xl bg-[#8297D8] text-white text-xs font-semibold hover:bg-[#6e85cf] transition-all shadow-xs"
            >
              {editingTask && editingTask.id ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
