import React, { useState, useEffect } from 'react';
import { X, Check, Target } from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { SavingsGoal } from '../../../types';

interface SavingsGoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingGoal?: SavingsGoal | null;
}

export const SavingsGoalModal: React.FC<SavingsGoalModalProps> = ({
  isOpen,
  onClose,
  editingGoal,
}) => {
  const { addSavingsGoal, updateSavingsGoal } = useApp();

  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      if (editingGoal) {
        setName(editingGoal.name);
        setTargetAmount(editingGoal.targetAmount.toString());
        setTargetDate(editingGoal.targetDate || '');
        setDescription(editingGoal.description || '');
      } else {
        setName('');
        setTargetAmount('');
        setTargetDate('');
        setDescription('');
      }
      setError(null);
    }
  }, [isOpen, editingGoal]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please provide a savings goal name.');
      return;
    }
    const target = parseFloat(targetAmount);
    if (isNaN(target) || target <= 0) {
      setError('Please enter a valid target amount greater than ₱0.');
      return;
    }

    if (editingGoal) {
      updateSavingsGoal(editingGoal.id, {
        name: name.trim(),
        targetAmount: target,
        targetDate: targetDate || undefined,
        description: description.trim() || undefined,
      });
    } else {
      addSavingsGoal({
        name: name.trim(),
        targetAmount: target,
        targetDate: targetDate || undefined,
        description: description.trim() || undefined,
      });
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-fade-in overflow-y-auto">
      <div className="w-full max-w-md bg-white dark:bg-[#202A3D] rounded-3xl p-5 sm:p-6 border border-slate-200/80 dark:border-slate-800 shadow-2xl space-y-4 my-auto">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-500 flex items-center justify-center">
              <Target className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-[#20283A] dark:text-[#F4F6FC]">
              {editingGoal ? 'Edit Savings Goal' : 'New Savings Goal'}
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
          {/* Goal Name */}
          <div>
            <label className="block text-[11px] font-semibold text-[#7C8497] dark:text-[#AAB4C8] mb-1">
              Goal Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError(null);
              }}
              placeholder="e.g. Emergency Fund, New Laptop, School Trip"
              autoFocus
              className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs font-medium text-[#20283A] dark:text-[#F4F6FC] focus:outline-none focus:ring-2 focus:ring-[#8297D8]/30"
            />
          </div>

          {/* Target Amount & Target Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-[#7C8497] dark:text-[#AAB4C8] mb-1">
                Target Amount (PHP ₱) *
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
                  value={targetAmount}
                  onChange={(e) => {
                    setTargetAmount(e.target.value);
                    setError(null);
                  }}
                  placeholder="0.00"
                  className="w-full pl-7 pr-3 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-[#20283A] dark:text-[#F4F6FC] focus:outline-none focus:ring-2 focus:ring-[#8297D8]/30"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#7C8497] dark:text-[#AAB4C8] mb-1">
                Target Date (Optional)
              </label>
              <input
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="w-full px-3 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs font-medium text-[#20283A] dark:text-[#F4F6FC] focus:outline-none focus:ring-2 focus:ring-[#8297D8]/30"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-[11px] font-semibold text-[#7C8497] dark:text-[#AAB4C8] mb-1">
              Description / Why are you saving?
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. For peace of mind, buying textbooks for 2nd semester"
              className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs font-medium text-[#20283A] dark:text-[#F4F6FC] focus:outline-none focus:ring-2 focus:ring-[#8297D8]/30 resize-none"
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
              {editingGoal ? 'Update Goal' : 'Create Goal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

