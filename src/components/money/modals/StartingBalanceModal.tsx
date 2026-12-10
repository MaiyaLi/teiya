import React, { useState, useEffect } from 'react';
import { X, Wallet, Check } from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { formatPHP } from '../../../utils/moneyFormatters';

interface StartingBalanceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const StartingBalanceModal: React.FC<StartingBalanceModalProps> = ({ isOpen, onClose }) => {
  const { financialSettings, updateStartingBalance } = useApp();
  const [balanceInput, setBalanceInput] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setBalanceInput(financialSettings.startingBalance.toString());
      setError(null);
    }
  }, [isOpen, financialSettings.startingBalance]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(balanceInput);
    if (isNaN(val) || val < 0) {
      setError('Please enter a valid non-negative starting balance amount.');
      return;
    }
    updateStartingBalance(val);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-fade-in">
      <div className="w-full max-w-sm bg-white dark:bg-[#202A3D] rounded-3xl p-5 sm:p-6 border border-slate-200/80 dark:border-slate-800 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#EAF0FC] dark:bg-[#23314A] text-[#8297D8] flex items-center justify-center">
              <Wallet className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-[#20283A] dark:text-[#F4F6FC]">
              Set Starting Balance
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#7C8497] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-[#7C8497] dark:text-[#AAB4C8] leading-relaxed">
          Enter the current money you already have before recording any new income or expenses. Changing this will recalculate your available balance.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] font-semibold text-[#7C8497] dark:text-[#AAB4C8] mb-1.5">
              Initial Amount in PHP (₱)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-[#7C8497]">
                ₱
              </span>
              <input
                type="number"
                step="any"
                min="0"
                inputMode="decimal"
                value={balanceInput}
                onChange={(e) => {
                  setBalanceInput(e.target.value);
                  setError(null);
                }}
                placeholder="0.00"
                autoFocus
                className="w-full pl-8 pr-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm font-semibold text-[#20283A] dark:text-[#F4F6FC] focus:outline-none focus:ring-2 focus:ring-[#8297D8]/30"
              />
            </div>
            {error && <p className="text-[11px] text-rose-500 font-medium mt-1">{error}</p>}
          </div>

          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-[11px] text-[#7C8497] flex items-center justify-between">
            <span>Current Recorded Balance:</span>
            <span className="font-bold text-[#20283A] dark:text-[#F4F6FC]">
              {formatPHP(financialSettings.startingBalance)}
            </span>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 rounded-xl text-xs font-semibold text-[#7C8497] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2 rounded-xl bg-[#8297D8] hover:bg-[#6e85cf] text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 shadow-xs"
            >
              <Check className="w-3.5 h-3.5" />
              Save Balance
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

