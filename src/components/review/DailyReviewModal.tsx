import React, { useState } from 'react';
import {
  X,
  Sparkles,
  CheckCircle2,
  Circle,
  Heart,
  ArrowRight,
  Smile,
  Save,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getFormattedDate } from '../../data/initialData';

export const DailyReviewModal: React.FC = () => {
  const {
    isDailyReviewOpen,
    setIsDailyReviewOpen,
    tasks,
    habits,
    saveReflection,
  } = useApp();

  const [calmMoment, setCalmMoment] = useState('');
  const [tomorrowFocus, setTomorrowFocus] = useState('');
  const [notes, setNotes] = useState('');
  const [isSaved, setIsSaved] = useState(false);

  if (!isDailyReviewOpen) return null;

  const todayStr = getFormattedDate(0);
  const todayTasks = tasks.filter((t) => t.dueDate === todayStr);
  const completedToday = todayTasks.filter((t) => t.completed);
  const incompleteToday = todayTasks.filter((t) => !t.completed);
  const habitsDoneToday = habits.filter((h) => h.completions[todayStr]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveReflection({
      date: todayStr,
      completedTasksCount: completedToday.length,
      habitCount: habitsDoneToday.length,
      calmMoment: calmMoment.trim() || 'Found quiet moments between tasks.',
      tomorrowFocus: tomorrowFocus.trim() || 'Take things at a gentle pace.',
      notes: notes.trim(),
    });
    setIsSaved(true);
    setTimeout(() => {
      setIsDailyReviewOpen(false);
      setIsSaved(false);
      setCalmMoment('');
      setTomorrowFocus('');
      setNotes('');
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#151C2B] rounded-3xl w-full max-w-lg max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-[#E9EAF8] dark:bg-[#262E44] flex items-center justify-center text-[#8297D8] shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-[#20283A] dark:text-[#F4F6FC] truncate">
                Daily Review & Wind Down
              </h2>
              <span className="text-xs text-[#7C8497] dark:text-[#AAB4C8] truncate block">
                Celebrating progress over perfection
              </span>
            </div>
          </div>
          <button
            onClick={() => setIsDailyReviewOpen(false)}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#7C8497] hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0 transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 sm:space-y-5">
          {/* 1. Today's Accomplishments summary */}
          <div className="p-3.5 sm:p-4 rounded-2xl bg-[#F7F8FC] dark:bg-[#202A3D]/40 border border-slate-200/60 dark:border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-[#20283A] dark:text-[#F4F6FC] gap-2">
              <span className="truncate">Completed Today ({completedToday.length})</span>
              <span className="text-emerald-500 font-medium shrink-0">
                {habitsDoneToday.length} of {habits.length} habits
              </span>
            </div>

            {completedToday.length === 0 ? (
              <p className="text-xs text-[#7C8497] py-1">
                No marked tasks today. Rest is part of the rhythm too.
              </p>
            ) : (
              <div className="space-y-1">
                {completedToday.slice(0, 3).map((t) => (
                  <div key={t.id} className="flex items-center gap-2 text-xs text-[#7C8497] min-w-0">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span className="break-words leading-tight flex-1">{t.title}</span>
                  </div>
                ))}
                {completedToday.length > 3 && (
                  <span className="text-[11px] text-[#7C8497] pl-5 block">
                    +{completedToday.length - 3} more finished
                  </span>
                )}
              </div>
            )}

            {incompleteToday.length > 0 && (
              <div className="text-[11px] text-[#7C8497] pt-2 border-t border-slate-200/50 dark:border-slate-700/50 leading-relaxed">
                <span>{incompleteToday.length} unfinished tasks carry over gently. No pressure.</span>
              </div>
            )}
          </div>

          {/* 2. Reflection Prompts */}
          <div className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#20283A] dark:text-[#F4F6FC] mb-1">
                What brought you a moment of calm today?
              </label>
              <textarea
                value={calmMoment}
                onChange={(e) => setCalmMoment(e.target.value)}
                rows={2}
                placeholder="A warm cup of tea, a good conversation, sunshine..."
                className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[#20283A] dark:text-[#F4F6FC] placeholder:text-[#7C8497] focus:outline-none focus:ring-2 focus:ring-[#8297D8]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#20283A] dark:text-[#F4F6FC] mb-1">
                What is one intention or focus for tomorrow?
              </label>
              <input
                type="text"
                value={tomorrowFocus}
                onChange={(e) => setTomorrowFocus(e.target.value)}
                placeholder="Finish the draft calmly, take a long walk..."
                className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[#20283A] dark:text-[#F4F6FC] placeholder:text-[#7C8497] focus:outline-none focus:ring-2 focus:ring-[#8297D8]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#20283A] dark:text-[#F4F6FC] mb-1">
                Gentle Evening Notes (Optional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                placeholder="Any closing thoughts before resting..."
                className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[#20283A] dark:text-[#F4F6FC] placeholder:text-[#7C8497] focus:outline-none focus:ring-2 focus:ring-[#8297D8]"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isSaved}
              className="w-full py-3 rounded-2xl bg-[#8297D8] text-white text-xs font-semibold hover:bg-[#6e85cf] flex items-center justify-center gap-2 transition-all shadow-md shadow-[#8297D8]/20 min-h-[44px]"
            >
              {isSaved ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-white" />
                  <span>Reflection Saved</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save Daily Reflection</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
