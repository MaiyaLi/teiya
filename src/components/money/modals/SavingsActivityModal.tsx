import React, { useState } from 'react';
import { X, Check, PiggyBank, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { SavingsGoal, SavingsActivityType } from '../../../types';
import { formatPHP } from '../../../utils/moneyFormatters';
import { getFormattedDate } from '../../../data/initialData';

interface SavingsActivityModalProps {
  goal: SavingsGoal | null;
  isOpen: boolean;
  onClose: () => void;
  defaultType?: SavingsActivityType;
}

export const SavingsActivityModal: React.FC<SavingsActivityModalProps> = ({
  goal,
  isOpen,
  onClose,
  defaultType = 'contribution',
}) => {
  const { addSavingsContribution, withdrawSavings, availableBalance } = useApp();

  const [type, setType] = useState<SavingsActivityType>(defaultType);
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(getFormattedDate(0));
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    if (isOpen) {
      setType(defaultType);
      setAmount('');
      setDate(getFormattedDate(0));
      setNote('');
      setError(null);
    }
  }, [isOpen, defaultType]);

  if (!isOpen || !goal) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(amount);
    if (isNaN(val) || val <= 0) {
      setError('Please enter an amount greater than ₱0.');
      return;
    }

    if (type === 'contribution') {
      if (val > availableBalance) {
        setError(`Amount exceeds your available balance (${formatPHP(availableBalance)}).`);
        return;
      }
      addSavingsContribution(goal.id, val, date, note.trim() || undefined);
    } else {
      if (val > goal.savedAmount) {
        setError(`Cannot withdraw more than currently saved in this goal (${formatPHP(goal.savedAmount)}).`);
        return;
      }
      const success = withdrawSavings(goal.id, val, date, note.trim() || undefined);
      if (!success) {
        setError('Withdrawal failed. Insufficient saved funds.');
        return;
      }
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-fade-in">
      <div className="w-full max-w-sm bg-white dark:bg-[#202A3D] rounded-3xl p-5 sm:p-6 border border-slate-200/80 dark:border-slate-800 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-500 flex items-center justify-center">
              <PiggyBank className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-[#20283A] dark:text-[#F4F6FC]">
              {type === 'contribution' ? 'Add to Savings' : 'Withdraw from Savings'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#7C8497] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Goal summary */}
        <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60">
          <div className="text-xs font-semibold text-[#7C8497] truncate">{goal.name}</div>
          <div className="flex items-center justify-between mt-1">
            <span className="text-xs text-[#7C8497]">Currently Saved:</span>
            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
              {formatPHP(goal.savedAmount)}
            </span>
          </div>
          <div className="flex items-center justify-between text-[11px] text-[#7C8497] mt-0.5">
            <span>Target Goal:</span>
            <span>{formatPHP(goal.targetAmount)}</span>
          </div>
        </div>

        {/* Activity Type Switcher */}
        <div className="grid grid-cols-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl gap-1">
          <button
            type="button"
            onClick={() => {
              setType('contribution');
              setError(null);
            }}
            className={`py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1 ${
              type === 'contribution'
                ? 'bg-white dark:bg-[#202A3D] text-[#8297D8] shadow-xs'
                : 'text-[#7C8497] hover:text-[#20283A]'
            }`}
          >
            <ArrowDownLeft className="w-3.5 h-3.5" />
            <span>Deposit</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setType('withdrawal');
              setError(null);
            }}
            className={`py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1 ${
              type === 'withdrawal'
                ? 'bg-white dark:bg-[#202A3D] text-rose-500 shadow-xs'
                : 'text-[#7C8497] hover:text-[#20283A]'
            }`}
          >
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>Withdraw</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {/* Amount */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-[11px] font-semibold text-[#7C8497] dark:text-[#AAB4C8]">
                Amount (PHP ₱) *
              </label>
              {type === 'contribution' && (
                <span className="text-[10px] text-[#7C8497]">
                  Available: {formatPHP(availableBalance)}
                </span>
              )}
            </div>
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
                autoFocus
                className="w-full pl-7 pr-3 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-[#20283A] dark:text-[#F4F6FC] focus:outline-none focus:ring-2 focus:ring-[#8297D8]/30"
              />
            </div>
          </div>

          {/* Date */}
          <div>
            <label className="block text-[11px] font-semibold text-[#7C8497] dark:text-[#AAB4C8] mb-1">
              Date *
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs font-medium text-[#20283A] dark:text-[#F4F6FC] focus:outline-none focus:ring-2 focus:ring-[#8297D8]/30"
            />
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
              placeholder="e.g. Extra allowance saved, Emergency withdrawal"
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
              className={`flex-1 py-2.5 rounded-xl text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 shadow-xs ${
                type === 'contribution' ? 'bg-[#8297D8] hover:bg-[#6e85cf]' : 'bg-rose-500 hover:bg-rose-600'
              }`}
            >
              <Check className="w-3.5 h-3.5" />
              <span>{type === 'contribution' ? 'Add Deposit' : 'Withdraw'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

