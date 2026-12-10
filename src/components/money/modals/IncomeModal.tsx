import React, { useState, useEffect } from 'react';
import { X, Check, ArrowDownLeft } from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { IncomeTransaction } from '../../../types';
import { INCOME_CATEGORIES } from '../../../utils/moneyFormatters';
import { getFormattedDate } from '../../../data/initialData';

interface IncomeModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingIncome?: IncomeTransaction | null;
}

export const IncomeModal: React.FC<IncomeModalProps> = ({
  isOpen,
  onClose,
  editingIncome,
}) => {
  const { addIncome, updateIncome } = useApp();

  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<string>(INCOME_CATEGORIES[0]);
  const [customCategory, setCustomCategory] = useState('');
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [date, setDate] = useState(getFormattedDate(0));
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      if (editingIncome) {
        setDescription(editingIncome.description);
        setAmount(editingIncome.amount.toString());
        setDate(editingIncome.date);
        setNote(editingIncome.note || '');
        if ((INCOME_CATEGORIES as readonly string[]).includes(editingIncome.category)) {
          setCategory(editingIncome.category);
          setIsCustomCategory(false);
          setCustomCategory('');
        } else {
          setCategory('Custom');
          setIsCustomCategory(true);
          setCustomCategory(editingIncome.category);
        }
      } else {
        setDescription('');
        setAmount('');
        setCategory(INCOME_CATEGORIES[0]);
        setIsCustomCategory(false);
        setCustomCategory('');
        setDate(getFormattedDate(0));
        setNote('');
      }
      setError(null);
    }
  }, [isOpen, editingIncome]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) {
      setError('Please provide an income source or description.');
      return;
    }
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setError('Please enter a valid income amount greater than ₱0.');
      return;
    }
    const finalCategory = isCustomCategory ? customCategory.trim() || 'Other Income' : category;

    if (editingIncome) {
      updateIncome(editingIncome.id, {
        description: description.trim(),
        amount: parsedAmount,
        category: finalCategory,
        date,
        note: note.trim() || undefined,
      });
    } else {
      addIncome({
        description: description.trim(),
        amount: parsedAmount,
        category: finalCategory,
        date,
        note: note.trim() || undefined,
      });
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-fade-in overflow-y-auto">
      <div className="w-full max-w-md bg-white dark:bg-[#202A3D] rounded-3xl p-5 sm:p-6 border border-slate-200/80 dark:border-slate-800 shadow-2xl space-y-4 my-auto">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <ArrowDownLeft className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-[#20283A] dark:text-[#F4F6FC]">
              {editingIncome ? 'Edit Income' : 'Record Income'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#7C8497] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {/* Income Description */}
          <div>
            <label className="block text-[11px] font-semibold text-[#7C8497] dark:text-[#AAB4C8] mb-1">
              Income Description *
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                setError(null);
              }}
              placeholder="e.g. Monthly allowance, Project payment, Birthday gift"
              autoFocus
              className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs font-medium text-[#20283A] dark:text-[#F4F6FC] focus:outline-none focus:ring-2 focus:ring-[#8297D8]/30"
            />
          </div>

          {/* Amount & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-[#7C8497] dark:text-[#AAB4C8] mb-1">
                Amount (PHP ₱) *
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[#7C8497]">
                  ₱
                </span>
                <input
                  type="number"
                  step="any"
                  min="0.01"
                  inputMode="decimal"
                  value={amount}
                  onChange={(e) => {
                    setAmount(e.target.value);
                    setError(null);
                  }}
                  placeholder="0.00"
                  className="w-full pl-7 pr-3 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-[#20283A] dark:text-[#F4F6FC] focus:outline-none focus:ring-2 focus:ring-[#8297D8]/30"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#7C8497] dark:text-[#AAB4C8] mb-1">
                Date Received *
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs font-medium text-[#20283A] dark:text-[#F4F6FC] focus:outline-none focus:ring-2 focus:ring-[#8297D8]/30"
              />
            </div>
          </div>

          {/* Category */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-[11px] font-semibold text-[#7C8497] dark:text-[#AAB4C8]">
                Category
              </label>
              <button
                type="button"
                onClick={() => {
                  setIsCustomCategory(!isCustomCategory);
                  if (!isCustomCategory) setCustomCategory('');
                }}
                className="text-[10px] text-[#8297D8] font-semibold hover:underline"
              >
                {isCustomCategory ? 'Use standard categories' : '+ Add custom category'}
              </button>
            </div>

            {isCustomCategory ? (
              <input
                type="text"
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                placeholder="Enter custom category name"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs font-medium text-[#20283A] dark:text-[#F4F6FC] focus:outline-none focus:ring-2 focus:ring-[#8297D8]/30"
              />
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {INCOME_CATEGORIES.map((cat) => {
                  const isSelected = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`py-2 px-2 rounded-xl text-[11px] font-medium border text-center transition-all truncate ${
                        isSelected
                          ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-semibold'
                          : 'border-slate-200/80 dark:border-slate-700 text-[#7C8497] dark:text-[#AAB4C8] hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Note */}
          <div>
            <label className="block text-[11px] font-semibold text-[#7C8497] dark:text-[#AAB4C8] mb-1">
              Optional Note
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Additional details (optional)"
              className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs font-medium text-[#20283A] dark:text-[#F4F6FC] focus:outline-none focus:ring-2 focus:ring-[#8297D8]/30"
            />
          </div>

          {error && <p className="text-[11px] text-rose-500 font-medium">{error}</p>}

          <div className="flex items-center gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl text-xs font-semibold text-[#7C8497] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 shadow-xs"
            >
              <Check className="w-3.5 h-3.5" />
              {editingIncome ? 'Update Income' : 'Save Income'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

