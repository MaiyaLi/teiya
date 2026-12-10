import React, { useState, useEffect } from 'react';
import { X, Check, ShoppingBag } from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { PlannedShoppingItem, ShoppingItemPriority } from '../../../types';
import { SHOPPING_CATEGORIES } from '../../../utils/moneyFormatters';

interface ShoppingItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingItem?: PlannedShoppingItem | null;
}

export const ShoppingItemModal: React.FC<ShoppingItemModalProps> = ({
  isOpen,
  onClose,
  editingItem,
}) => {
  const { addPlannedShoppingItem, updatePlannedShoppingItem } = useApp();

  const [name, setName] = useState('');
  const [estimatedPrice, setEstimatedPrice] = useState('');
  const [category, setCategory] = useState<string>(SHOPPING_CATEGORIES[0]);
  const [priority, setPriority] = useState<ShoppingItemPriority>('medium');
  const [targetDate, setTargetDate] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      if (editingItem) {
        setName(editingItem.name);
        setEstimatedPrice(editingItem.estimatedPrice.toString());
        setCategory(editingItem.category);
        setPriority(editingItem.priority);
        setTargetDate(editingItem.targetPurchaseDate || '');
        setNote(editingItem.note || '');
      } else {
        setName('');
        setEstimatedPrice('');
        setCategory(SHOPPING_CATEGORIES[0]);
        setPriority('medium');
        setTargetDate('');
        setNote('');
      }
      setError(null);
    }
  }, [isOpen, editingItem]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please provide an item name.');
      return;
    }
    const price = parseFloat(estimatedPrice);
    if (isNaN(price) || price < 0) {
      setError('Please enter a valid estimated price.');
      return;
    }

    if (editingItem) {
      updatePlannedShoppingItem(editingItem.id, {
        name: name.trim(),
        estimatedPrice: price,
        category,
        priority,
        targetPurchaseDate: targetDate || undefined,
        note: note.trim() || undefined,
      });
    } else {
      addPlannedShoppingItem({
        name: name.trim(),
        estimatedPrice: price,
        category,
        priority,
        status: 'not_purchased',
        targetPurchaseDate: targetDate || undefined,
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
            <div className="w-8 h-8 rounded-xl bg-violet-50 dark:bg-violet-950/40 text-violet-500 flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-[#20283A] dark:text-[#F4F6FC]">
              {editingItem ? 'Edit Planned Item' : 'Add to Shopping Plan'}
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
          {/* Item Name */}
          <div>
            <label className="block text-[11px] font-semibold text-[#7C8497] dark:text-[#AAB4C8] mb-1">
              Item Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError(null);
              }}
              placeholder="e.g. Scientific Calculator, Running Shoes"
              autoFocus
              className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs font-medium text-[#20283A] dark:text-[#F4F6FC] focus:outline-none focus:ring-2 focus:ring-[#8297D8]/30"
            />
          </div>

          {/* Estimated Price & Target Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-[#7C8497] dark:text-[#AAB4C8] mb-1">
                Estimated Price (PHP ₱) *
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
                  value={estimatedPrice}
                  onChange={(e) => {
                    setEstimatedPrice(e.target.value);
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

          {/* Priority */}
          <div>
            <label className="block text-[11px] font-semibold text-[#7C8497] dark:text-[#AAB4C8] mb-1.5">
              Priority
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['high', 'medium', 'low'] as ShoppingItemPriority[]).map((p) => {
                const isSelected = priority === p;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPriority(p)}
                    className={`py-2 px-2 rounded-xl text-xs font-semibold capitalize border transition-all text-center ${
                      isSelected
                        ? p === 'high'
                          ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400'
                          : p === 'medium'
                          ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400'
                          : 'border-slate-400 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                        : 'border-slate-200 dark:border-slate-700 text-[#7C8497]'
                    }`}
                  >
                    {p}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="block text-[11px] font-semibold text-[#7C8497] dark:text-[#AAB4C8] mb-1.5">
              Category
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {SHOPPING_CATEGORIES.map((cat) => {
                const isSelected = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`py-2 px-2 rounded-xl text-[11px] font-medium border text-center transition-all truncate ${
                      isSelected
                        ? 'border-violet-500 bg-violet-50 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400 font-semibold'
                        : 'border-slate-200/80 dark:border-slate-700 text-[#7C8497] dark:text-[#AAB4C8] hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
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
              placeholder="e.g. Check for sale at mall, link/store name"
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
              className="flex-1 py-2.5 rounded-xl bg-[#8297D8] hover:bg-[#6e85cf] text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 shadow-xs"
            >
              <Check className="w-3.5 h-3.5" />
              {editingItem ? 'Update Item' : 'Add to Plan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

