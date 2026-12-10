import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, CheckSquare, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ChecklistItem } from '../../types';

const CATEGORIES = ['Personal', 'Routine', 'Travel', 'Home', 'Work', 'Wellness'];

export const ChecklistModal: React.FC = () => {
  const {
    activeModal,
    setActiveModal,
    editingChecklist,
    setEditingChecklist,
    addChecklist,
    updateChecklist,
  } = useApp();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Personal');
  const [items, setItems] = useState<ChecklistItem[]>([]);
  const [newItemText, setNewItemText] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (activeModal === 'checklist') {
      if (editingChecklist) {
        setTitle(editingChecklist.title);
        setDescription(editingChecklist.description || '');
        setCategory(editingChecklist.category || 'Personal');
        setItems(editingChecklist.items ? [...editingChecklist.items] : []);
      } else {
        setTitle('');
        setDescription('');
        setCategory('Personal');
        setItems([]);
      }
      setNewItemText('');
      setErrorMsg('');
    }
  }, [editingChecklist, activeModal]);

  if (activeModal !== 'checklist') return null;

  const handleAddItem = () => {
    const trimmed = newItemText.trim();
    if (!trimmed) return;

    const newItem: ChecklistItem = {
      id: `ci-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      text: trimmed,
      done: false,
    };

    setItems((prev) => [...prev, newItem]);
    setNewItemText('');
    setErrorMsg('');
  };

  const handleKeyDownNewItem = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddItem();
    }
  };

  const handleRemoveItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClose = () => {
    setEditingChecklist(null);
    setActiveModal('none');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setErrorMsg('Please enter a checklist title.');
      return;
    }

    if (items.length === 0) {
      setErrorMsg('Please add at least one item to your checklist.');
      return;
    }

    if (editingChecklist) {
      updateChecklist(editingChecklist.id, {
        title: trimmedTitle,
        description: description.trim(),
        category,
        items,
      });
    } else {
      addChecklist({
        title: trimmedTitle,
        description: description.trim(),
        category,
        icon: 'check-square',
        isTemplate: true,
        items,
      });
    }

    handleClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="checklist-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div className="bg-white dark:bg-[#151C2B] rounded-3xl w-full max-w-lg max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5 min-w-0 pr-2">
            <div className="w-8 h-8 rounded-xl bg-[#EAF0FC] dark:bg-[#23314A] text-[#8297D8] flex items-center justify-center shrink-0">
              <CheckSquare className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2
                id="checklist-modal-title"
                className="text-base font-bold text-[#20283A] dark:text-[#F4F6FC] truncate"
              >
                {editingChecklist ? 'Edit Checklist' : 'Create Checklist'}
              </h2>
              <p className="text-xs text-[#7C8497] dark:text-[#AAB4C8] truncate">
                {editingChecklist
                  ? 'Update your checklist items and details'
                  : 'Build a reusable routine or packing template'}
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#7C8497] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/50 text-rose-700 dark:text-rose-300 text-xs">
              {errorMsg}
            </div>
          )}

          {/* Title */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#20283A] dark:text-[#F4F6FC] flex items-center gap-1">
              Checklist Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              placeholder="e.g., Weekend Sanctuary Reset, Morning Focus Routine"
              className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#202A3D] text-[#20283A] dark:text-[#F4F6FC] placeholder:text-[#7C8497] focus:outline-none focus:ring-2 focus:ring-[#8297D8]"
              autoFocus
            />
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#20283A] dark:text-[#F4F6FC]">
              Description (Optional)
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g., A calm 20-minute flow to refresh my workspace"
              className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#202A3D] text-[#20283A] dark:text-[#F4F6FC] placeholder:text-[#7C8497] focus:outline-none focus:ring-2 focus:ring-[#8297D8]"
            />
          </div>

          {/* Category */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#20283A] dark:text-[#F4F6FC]">
              Category
            </label>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                    category === cat
                      ? 'bg-[#8297D8] text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-[#7C8497] dark:text-[#AAB4C8] hover:text-[#20283A]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Checklist Items Input Section */}
          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800/80">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-[#20283A] dark:text-[#F4F6FC]">
                Checklist Items ({items.length}) <span className="text-rose-500">*</span>
              </label>
              <span className="text-[11px] text-[#7C8497]">Add multiple items below</span>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={newItemText}
                onChange={(e) => setNewItemText(e.target.value)}
                onKeyDown={handleKeyDownNewItem}
                placeholder="Type an item and tap Add..."
                className="flex-1 px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#202A3D] text-[#20283A] dark:text-[#F4F6FC] placeholder:text-[#7C8497] focus:outline-none focus:ring-2 focus:ring-[#8297D8]"
              />
              <button
                type="button"
                onClick={handleAddItem}
                disabled={!newItemText.trim()}
                className="px-4 py-2 rounded-xl bg-[#8297D8] text-white text-xs font-semibold hover:bg-[#6e85cf] disabled:opacity-50 disabled:cursor-not-allowed transition-all shrink-0 min-h-[36px]"
              >
                Add
              </button>
            </div>

            {/* Items List */}
            <div className="space-y-1.5 pt-1 max-h-56 overflow-y-auto pr-0.5">
              {items.length === 0 ? (
                <div className="p-4 text-center rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-dashed border-slate-200 dark:border-slate-800 text-xs text-[#7C8497]">
                  No items added yet. Type an item above and tap + Add.
                </div>
              ) : (
                items.map((item, index) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200/60 dark:border-slate-800 group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <span className="w-5 h-5 rounded-full bg-slate-200 dark:bg-slate-800 text-[11px] font-semibold text-[#7C8497] flex items-center justify-center shrink-0">
                        {index + 1}
                      </span>
                      <span className="text-xs text-[#20283A] dark:text-[#F4F6FC] break-words flex-1">
                        {item.text}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(item.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors shrink-0"
                      title="Remove item"
                      aria-label={`Remove ${item.text}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </form>

        {/* Footer Actions */}
        <div className="p-4 sm:p-5 border-t border-slate-200/80 dark:border-slate-800/80 flex items-center justify-end gap-2.5 bg-slate-50/50 dark:bg-[#131926] shrink-0">
          <button
            type="button"
            onClick={handleClose}
            className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold text-[#7C8497] dark:text-[#AAB4C8] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="px-5 py-2.5 rounded-xl bg-[#8297D8] text-white text-xs font-semibold hover:bg-[#6e85cf] transition-all shadow-xs flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{editingChecklist ? 'Save Changes' : 'Create Checklist'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

