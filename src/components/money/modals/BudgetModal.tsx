import React, { useState, useEffect } from 'react';
import { X, Check, PieChart } from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { Budget, BudgetPeriod } from '../../../types';
import { EXPENSE_CATEGORIES } from '../../../utils/moneyFormatters';
import { getFormattedDate } from '../../../data/initialData';

interface BudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingBudget?: Budget | null;
}

export const BudgetModal: React.FC<BudgetModalProps> = ({
  isOpen,
  onClose,
  editingBudget,
}) => {
  const { addBudget, updateBudget } = useApp();

  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [period, setPeriod] = useState<BudgetPeriod>('monthly');
  const [category, setCategory] = useState<string>('all');
  const [startDate, setStartDate] = useState(getFormattedDate(0));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      if (editingBudget) {
        setName(editingBudget.name);
        setAmount(editingBudget.amount.toString());
        setPeriod(editingBudget.period);
        setCategory(editingBudget.category || 'all');
        setStartDate(editingBudget.startDate);
      } else {
        setName('');
        setAmount('');
        setPeriod('monthly');
        setCategory('all');
        setStartDate(getFormattedDate(0));
      }
      setError(null);
    }
  }, [isOpen, editingBudget]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please provide a budget name.');
      return;
    }
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setError('Please enter a valid budget limit greater than ₱0.');
      return;
    }

    if (editingBudget) {
      updateBudget(editingBudget.id, {
        name: name.trim(),
        amount: parsedAmount,
        period,
        category,
        startDate,
      });
    } else {
      addBudget({
        name: name.trim(),
        amount: parsedAmount,
        period,
        category,
        startDate,
      });
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-fade-in overflow-y-auto">
      <div className="w-full max-w-md bg-white dark:bg-[#202A3D] rounded-3xl p-5 sm:p-6 border border-slate-200/80 dark:border-slate-800 shadow-2xl space-y-4 my-auto">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-500 flex items-center justify-center">
              <PieChart className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-[#20283A] dark:text-[#F4F6FC]">
              {editingBudget ? 'Edit Budget' : 'Create Budget'}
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
          {/* Budget Name */}
          <div>
            <label className="block text-[11px] font-semibold text-[#7C8497] dark:text-[#AAB4C8] mb-1">
              Budget Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError(null);
              }}
              placeholder="e.g. Monthly Food Limit, Weekly Transport, Overall Budget"
              autoFocus
              className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs font-medium text-[#20283A] dark:text-[#F4F6FC] focus:outline-none focus:ring-2 focus:ring-[#8297D8]/30"
            />
          </div>

          {/* Amount & Period */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-[#7C8497] dark:text-[#AAB4C8] mb-1">
                Limit Amount (PHP ₱) *
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[#7C8497]">
                  ₱
                </span>
                <input
                  type="number"
                  step="any"
                  min="1"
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
                Budget Period *
              </label>
              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value as BudgetPeriod)}
                className="w-full px-3 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs font-medium text-[#20283A] dark:text-[#F4F6FC] focus:outline-none focus:ring-2 focus:ring-[#8297D8]/30"
              >
                <option value="daily">Daily Budget</option>
                <option value="weekly">Weekly Budget</option>
                <option value="monthly">Monthly Budget</option>
              </select>
            </div>
          </div>

          {/* Target Category */}
          <div>
            <label className="block text-[11px] font-semibold text-[#7C8497] dark:text-[#AAB4C8] mb-1">
              Applies to Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs font-medium text-[#20283A] dark:text-[#F4F6FC] focus:outline-none focus:ring-2 focus:ring-[#8297D8]/30"
            >
              <option value="all">All Expenses (General Budget)</option>
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Start Date */}
          <div>
            <label className="block text-[11px] font-semibold text-[#7C8497] dark:text-[#AAB4C8] mb-1">
              Start Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs font-medium text-[#20283A] dark:text-[#F4F6FC] focus:outline-none focus:ring-2 focus:ring-[#8297D8]/30"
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
              className="flex-1 py-2.5 rounded-xl bg-[#8297D8] hover:bg-[#6e85cf] text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 shadow-xs"
            >
              <Check className="w-3.5 h-3.5" />
              {editingBudget ? 'Update Budget' : 'Save Budget'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

