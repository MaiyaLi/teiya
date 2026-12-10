import React, { useState } from 'react';
import { X, CheckCircle, Receipt, ArrowRight } from 'lucide-react';
import { PlannedShoppingItem } from '../../../types';
import { formatPHP } from '../../../utils/moneyFormatters';

interface PurchaseConfirmModalProps {
  item: PlannedShoppingItem | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (recordAsExpense: boolean, actualAmount: number) => void;
}

export const PurchaseConfirmModal: React.FC<PurchaseConfirmModalProps> = ({
  item,
  isOpen,
  onClose,
  onConfirm,
}) => {
  const [actualAmount, setActualAmount] = useState<string>('');

  React.useEffect(() => {
    if (item) {
      setActualAmount(item.estimatedPrice.toString());
    }
  }, [item]);

  if (!isOpen || !item) return null;

  const handleRecordExpense = () => {
    const amt = parseFloat(actualAmount);
    const finalAmt = isNaN(amt) || amt < 0 ? item.estimatedPrice : amt;
    onConfirm(true, finalAmt);
    onClose();
  };

  const handleMarkPurchasedOnly = () => {
    onConfirm(false, item.estimatedPrice);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-fade-in">
      <div className="w-full max-w-sm bg-white dark:bg-[#202A3D] rounded-3xl p-5 sm:p-6 border border-slate-200/80 dark:border-slate-800 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <CheckCircle className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-[#20283A] dark:text-[#F4F6FC]">
              Mark as Purchased
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#7C8497] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60">
          <div className="text-xs font-semibold text-[#7C8497] dark:text-[#AAB4C8]">Item:</div>
          <div className="text-sm font-bold text-[#20283A] dark:text-[#F4F6FC] mt-0.5 truncate">
            {item.name}
          </div>
          <div className="text-xs text-[#8297D8] font-semibold mt-1">
            Estimated: {formatPHP(item.estimatedPrice)}
          </div>
        </div>

        {/* Option 1: Record as Expense */}
        <div className="space-y-2 p-3.5 rounded-2xl bg-[#EAF0FC]/60 dark:bg-[#23314A]/40 border border-[#8297D8]/30">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#20283A] dark:text-[#F4F6FC]">
            <Receipt className="w-4 h-4 text-[#8297D8]" />
            <span>Record as an Actual Expense</span>
          </div>
          <p className="text-[11px] text-[#7C8497] dark:text-[#AAB4C8] leading-tight">
            Creates an expense transaction and deducts from your available balance.
          </p>
          <div className="pt-1">
            <label className="block text-[10px] font-semibold text-[#7C8497] mb-1">
              Actual Amount Spent (PHP ₱)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[#7C8497]">
                ₱
              </span>
              <input
                type="number"
                step="any"
                min="0"
                inputMode="decimal"
                value={actualAmount}
                onChange={(e) => setActualAmount(e.target.value)}
                className="w-full pl-7 pr-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-[#20283A] dark:text-[#F4F6FC]"
              />
            </div>
          </div>
          <button
            type="button"
            onClick={handleRecordExpense}
            className="w-full mt-2 py-2 rounded-xl bg-[#8297D8] hover:bg-[#6e85cf] text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 shadow-xs"
          >
            <span>Record Expense ({formatPHP(parseFloat(actualAmount) || item.estimatedPrice)})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Option 2: Mark without expense */}
        <div className="pt-1">
          <button
            type="button"
            onClick={handleMarkPurchasedOnly}
            className="w-full py-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-[#20283A] dark:text-[#F4F6FC] transition-colors"
          >
            Mark Purchased Only (No Expense Recorded)
          </button>
        </div>
      </div>
    </div>
  );
};

