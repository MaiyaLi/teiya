import React, { useState, useEffect } from 'react';
import { X, Droplets, BookOpen, Footprints, Sparkles, Clock, Heart } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { HabitFrequency } from '../../types';
import { getFormattedDate } from '../../data/initialData';

export const HabitModal: React.FC = () => {
  const { activeModal, setActiveModal, editingHabit, setEditingHabit, addHabit, updateHabit } = useApp();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [icon, setIcon] = useState('sparkles');
  const [category, setCategory] = useState('Health');
  const [frequency, setFrequency] = useState<HabitFrequency>('daily');
  const [targetValue, setTargetValue] = useState(1);
  const [targetUnit, setTargetUnit] = useState('time');
  const [preferredTime, setPreferredTime] = useState('08:00');
  const [hasTime, setHasTime] = useState(false);

  useEffect(() => {
    if (editingHabit) {
      setName(editingHabit.name);
      setDescription(editingHabit.description || '');
      setIcon(editingHabit.icon);
      setCategory(editingHabit.category);
      setFrequency(editingHabit.frequency);
      setTargetValue(editingHabit.target.value);
      setTargetUnit(editingHabit.target.unit);
      if (editingHabit.preferredTime) {
        setPreferredTime(editingHabit.preferredTime);
        setHasTime(true);
      } else {
        setHasTime(false);
      }
    } else {
      setName('');
      setDescription('');
      setIcon('sparkles');
      setCategory('Health');
      setFrequency('daily');
      setTargetValue(1);
      setTargetUnit('time');
      setPreferredTime('08:00');
      setHasTime(false);
    }
  }, [editingHabit, activeModal]);

  if (activeModal !== 'habit') return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (editingHabit) {
      updateHabit(editingHabit.id, {
        name: name.trim(),
        description: description.trim(),
        icon,
        category,
        frequency,
        target: { value: targetValue, unit: targetUnit },
        preferredTime: hasTime ? preferredTime : undefined,
      });
    } else {
      addHabit({
        name: name.trim(),
        description: description.trim(),
        icon,
        category,
        frequency,
        target: { value: targetValue, unit: targetUnit },
        preferredTime: hasTime ? preferredTime : undefined,
        startDate: getFormattedDate(0),
      });
    }

    setEditingHabit(null);
    setActiveModal('none');
  };

  const handleClose = () => {
    setEditingHabit(null);
    setActiveModal('none');
  };

  const ICONS = [
    { id: 'sparkles', label: 'Sparkle', icon: Sparkles },
    { id: 'droplets', label: 'Water', icon: Droplets },
    { id: 'footprints', label: 'Walk', icon: Footprints },
    { id: 'book-open', label: 'Read', icon: BookOpen },
  ];

  const CATEGORIES = ['Health', 'Personal', 'Work', 'Mindfulness', 'Home'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#151C2B] rounded-3xl w-full max-w-md max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between shrink-0">
          <div className="min-w-0 pr-2">
            <h2 className="text-sm sm:text-base font-bold text-[#20283A] dark:text-[#F4F6FC] truncate">
              {editingHabit ? 'Edit Habit' : 'New Gentle Routine'}
            </h2>
            <p className="text-[11px] text-[#7C8497] dark:text-[#AAB4C8] truncate">
              Progress over perfection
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
              Habit Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. 15 minutes of quiet reading"
              className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[#20283A] dark:text-[#F4F6FC] focus:outline-none focus:ring-2 focus:ring-[#8297D8]"
              required
              autoFocus
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#20283A] dark:text-[#F4F6FC] mb-1">
              Gentle Reminder / Motivation
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Why this routine nourishes you..."
              className="w-full px-3.5 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[#20283A] dark:text-[#F4F6FC]"
            />
          </div>

          {/* Icon Choice */}
          <div>
            <label className="block text-xs font-semibold text-[#20283A] dark:text-[#F4F6FC] mb-1.5">
              Icon
            </label>
            <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
              {ICONS.map((i) => {
                const IconComponent = i.icon;
                return (
                  <button
                    key={i.id}
                    type="button"
                    onClick={() => setIcon(i.id)}
                    className={`py-2 px-1 rounded-xl text-xs flex flex-col items-center gap-1 border transition-all ${
                      icon === i.id
                        ? 'border-[#8297D8] bg-[#EAF0FC] dark:bg-[#23314A] text-[#8297D8] font-semibold'
                        : 'border-slate-200 dark:border-slate-800 text-[#7C8497]'
                    }`}
                  >
                    <IconComponent className="w-4 h-4 shrink-0" />
                    <span className="text-[10px] sm:text-xs truncate">{i.label}</span>
                  </button>
                );
              })}
            </div>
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
          </div>

          {/* Frequency */}
          <div>
            <label className="block text-xs font-semibold text-[#20283A] dark:text-[#F4F6FC] mb-1.5">
              Frequency
            </label>
            <div className="grid grid-cols-3 gap-1.5 sm:gap-2 text-xs">
              {(['daily', 'weekdays', 'custom'] as HabitFrequency[]).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFrequency(f)}
                  className={`py-2 px-1 rounded-xl capitalize transition-colors text-center truncate ${
                    frequency === f
                      ? 'bg-[#8297D8] text-white font-semibold'
                      : 'bg-slate-100 dark:bg-slate-800 text-[#7C8497]'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Target */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#20283A] dark:text-[#F4F6FC] mb-1">
                Target Amount
              </label>
              <input
                type="number"
                min={1}
                value={targetValue}
                onChange={(e) => setTargetValue(Math.max(1, Number(e.target.value)))}
                className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[#20283A] dark:text-[#F4F6FC]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#20283A] dark:text-[#F4F6FC] mb-1">
                Unit (e.g. min, glass, page)
              </label>
              <input
                type="text"
                value={targetUnit}
                onChange={(e) => setTargetUnit(e.target.value)}
                placeholder="minutes"
                className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[#20283A] dark:text-[#F4F6FC]"
              />
            </div>
          </div>

          {/* Preferred time */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold text-[#20283A] dark:text-[#F4F6FC]">
                Reminder Time
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer text-[11px] text-[#7C8497]">
                <input
                  type="checkbox"
                  checked={hasTime}
                  onChange={(e) => setHasTime(e.target.checked)}
                  className="rounded text-[#8297D8] focus:ring-0"
                />
                <span>Set time</span>
              </label>
            </div>
            <input
              type="time"
              value={preferredTime}
              disabled={!hasTime}
              onChange={(e) => setPreferredTime(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[#20283A] dark:text-[#F4F6FC] disabled:opacity-40"
            />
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
              {editingHabit ? 'Save Habit' : 'Create Routine'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
