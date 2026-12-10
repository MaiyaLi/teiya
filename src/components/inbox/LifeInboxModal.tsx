import React, { useState } from 'react';
import {
  X,
  Plus,
  Search,
  CheckCircle,
  Archive,
  ArrowRight,
  Calendar,
  Bell,
  BookOpen,
  ShoppingBag,
  Trash2,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { InboxItem } from '../../types';
import { TeiyaSymbol } from '../common/TeiyaSymbol';

export const LifeInboxModal: React.FC = () => {
  const {
    isLifeInboxOpen,
    setIsLifeInboxOpen,
    inbox,
    addInboxItem,
    updateInboxItem,
    deleteInboxItem,
    convertInboxItem,
  } = useApp();

  const [inputVal, setInputVal] = useState('');
  const [selectedTypeHint, setSelectedTypeHint] = useState<InboxItem['typeHint']>('idea');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'unprocessed' | 'all' | 'archived'>('unprocessed');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');

  if (!isLifeInboxOpen) return null;

  const handleQuickCapture = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim()) return;
    addInboxItem(inputVal, selectedTypeHint);
    setInputVal('');
  };

  const startEdit = (item: InboxItem) => {
    setEditingId(item.id);
    setEditingText(item.content);
  };

  const saveEdit = (id: string) => {
    if (editingText.trim()) {
      updateInboxItem(id, { content: editingText.trim() });
    }
    setEditingId(null);
  };

  const filteredItems = inbox
    .filter((item) => {
      if (filterMode === 'unprocessed') return !item.processed && !item.archived;
      if (filterMode === 'archived') return item.archived;
      return !item.archived;
    })
    .filter((item) => item.content.toLowerCase().includes(searchQuery.toLowerCase()));

  const TYPE_OPTIONS: { id: InboxItem['typeHint']; label: string }[] = [
    { id: 'idea', label: 'Idea' },
    { id: 'task', label: 'Task' },
    { id: 'reminder', label: 'Reminder' },
    { id: 'shopping', label: 'To Buy' },
    { id: 'note', label: 'Note' },
    { id: 'link', label: 'Link' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#151C2B] rounded-3xl w-full max-w-lg max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-[#20283A] dark:text-[#F4F6FC] flex items-center gap-2 truncate">
              <span>Life Inbox</span>
              <span className="text-xs font-normal text-[#7C8497] dark:text-[#AAB4C8] shrink-0">
                Quick Capture
              </span>
            </h2>
            <p className="text-xs text-[#7C8497] dark:text-[#AAB4C8] truncate">
              Unload thoughts immediately. Organize them anytime.
            </p>
          </div>
          <button
            onClick={() => setIsLifeInboxOpen(false)}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#7C8497] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Capture Input Form */}
        <div className="p-3.5 sm:p-4 border-b border-slate-100 dark:border-slate-800/60 bg-[#F7F8FC] dark:bg-[#202A3D]/40">
          <form onSubmit={handleQuickCapture} className="space-y-2.5">
            <div className="relative">
              <input
                type="text"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                placeholder="Capture an idea, reminder, book, or task..."
                className="w-full pl-3.5 pr-12 py-2.5 rounded-2xl bg-white dark:bg-[#202A3D] border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-[#20283A] dark:text-[#F4F6FC] placeholder:text-[#7C8497]/70 focus:outline-none focus:ring-2 focus:ring-[#8297D8] transition-all"
                autoFocus
              />
              <button
                type="submit"
                disabled={!inputVal.trim()}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-xl bg-[#8297D8] text-white flex items-center justify-center disabled:opacity-40 transition-all hover:bg-[#6e85cf]"
                aria-label="Save to Inbox"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* Type hints tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
              <span className="text-[11px] text-[#7C8497] shrink-0 mr-1 font-medium">Type:</span>
              {TYPE_OPTIONS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedTypeHint(t.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs transition-colors shrink-0 ${
                    selectedTypeHint === t.id
                      ? 'bg-[#8297D8] text-white font-medium'
                      : 'bg-white dark:bg-[#202A3D] text-[#7C8497] dark:text-[#AAB4C8] hover:text-[#20283A] border border-slate-200/60 dark:border-slate-700/60'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </form>
        </div>

        {/* Filter and Search Bar (Stacks cleanly on narrow mobile) */}
        <div className="px-3.5 sm:px-4 py-2.5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800/60">
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800/80 p-0.5 rounded-xl text-xs w-full sm:w-auto justify-between sm:justify-start">
            <button
              onClick={() => setFilterMode('unprocessed')}
              className={`flex-1 sm:flex-initial px-2.5 py-1.5 rounded-lg transition-colors text-center ${
                filterMode === 'unprocessed'
                  ? 'bg-white dark:bg-[#202A3D] text-[#20283A] dark:text-[#F4F6FC] font-semibold shadow-xs'
                  : 'text-[#7C8497] dark:text-[#AAB4C8]'
              }`}
            >
              Inbox ({inbox.filter((i) => !i.processed && !i.archived).length})
            </button>
            <button
              onClick={() => setFilterMode('all')}
              className={`flex-1 sm:flex-initial px-2.5 py-1.5 rounded-lg transition-colors text-center ${
                filterMode === 'all'
                  ? 'bg-white dark:bg-[#202A3D] text-[#20283A] dark:text-[#F4F6FC] font-semibold shadow-xs'
                  : 'text-[#7C8497] dark:text-[#AAB4C8]'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFilterMode('archived')}
              className={`flex-1 sm:flex-initial px-2.5 py-1.5 rounded-lg transition-colors text-center ${
                filterMode === 'archived'
                  ? 'bg-white dark:bg-[#202A3D] text-[#20283A] dark:text-[#F4F6FC] font-semibold shadow-xs'
                  : 'text-[#7C8497] dark:text-[#AAB4C8]'
              }`}
            >
              Archived
            </button>
          </div>

          <div className="relative w-full sm:w-44">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#7C8497]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search..."
              className="w-full pl-7 pr-2 py-1.5 text-xs rounded-xl bg-slate-100 dark:bg-slate-800 border-none text-[#20283A] dark:text-[#F4F6FC] placeholder:text-[#7C8497]"
            />
          </div>
        </div>

        {/* Item List */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-4 space-y-2.5">
          {filteredItems.length === 0 ? (
            <div className="text-center py-10 space-y-2.5">
              <div className="flex justify-center">
                <TeiyaSymbol size={44} className="mx-auto" />
              </div>
              <div className="text-sm font-semibold text-[#20283A] dark:text-[#F4F6FC]">
                {filterMode === 'unprocessed'
                  ? 'Your mind is clear. Nothing waiting in your inbox.'
                  : 'No items match your search.'}
              </div>
              <p className="text-xs text-[#7C8497] dark:text-[#AAB4C8]">
                Jot down any fleeting thought above anytime.
              </p>
            </div>
          ) : (
            filteredItems.map((item) => (
              <div
                key={item.id}
                className={`p-3.5 rounded-2xl border transition-all overflow-hidden ${
                  item.processed
                    ? 'bg-slate-50/60 dark:bg-[#202A3D]/30 border-slate-200/50 dark:border-slate-800/50 opacity-70'
                    : 'bg-white dark:bg-[#202A3D] border-slate-200/80 dark:border-slate-800 shadow-[0_1px_3px_rgba(0,0,0,0.02)]'
                }`}
              >
                {editingId === item.id ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={editingText}
                      onChange={(e) => setEditingText(e.target.value)}
                      className="flex-1 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 text-xs bg-white dark:bg-slate-800"
                    />
                    <button
                      onClick={() => saveEdit(item.id)}
                      className="px-3.5 py-2 bg-[#8297D8] text-white rounded-xl text-xs font-semibold"
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <p
                        onClick={() => startEdit(item)}
                        className={`text-xs sm:text-sm cursor-pointer hover:text-[#8297D8] transition-colors leading-relaxed break-words flex-1 ${
                          item.processed
                            ? 'line-through text-[#7C8497]'
                            : 'text-[#20283A] dark:text-[#F4F6FC]'
                        }`}
                      >
                        {item.content}
                      </p>
                      <span className="text-[10px] text-[#7C8497] uppercase tracking-wider shrink-0 font-semibold bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded-md">
                        {item.typeHint}
                      </span>
                    </div>

                    {/* Fast conversion buttons (Responsive wrapping) */}
                    <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/60 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex flex-wrap items-center gap-1">
                        <span className="text-[10px] text-[#7C8497] mr-1 font-medium">Convert:</span>
                        <button
                          onClick={() => convertInboxItem(item.id, 'task')}
                          title="Convert to Task"
                          className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-[#8297D8] hover:text-white text-[#20283A] dark:text-[#F4F6FC] transition-colors text-[11px] flex items-center gap-1 min-h-[28px]"
                        >
                          <Calendar className="w-3 h-3" />
                          <span>Task</span>
                        </button>
                        <button
                          onClick={() => convertInboxItem(item.id, 'reminder')}
                          title="Convert to Reminder"
                          className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-[#8297D8] hover:text-white text-[#20283A] dark:text-[#F4F6FC] transition-colors text-[11px] flex items-center gap-1 min-h-[28px]"
                        >
                          <Bell className="w-3 h-3" />
                          <span>Reminder</span>
                        </button>
                        <button
                          onClick={() => convertInboxItem(item.id, 'note')}
                          title="Convert to Note"
                          className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-[#8297D8] hover:text-white text-[#20283A] dark:text-[#F4F6FC] transition-colors text-[11px] flex items-center gap-1 min-h-[28px]"
                        >
                          <BookOpen className="w-3 h-3" />
                          <span>Note</span>
                        </button>
                        <button
                          onClick={() => convertInboxItem(item.id, 'shopping')}
                          title="Convert to Shopping item"
                          className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-[#8297D8] hover:text-white text-[#20283A] dark:text-[#F4F6FC] transition-colors text-[11px] flex items-center gap-1 min-h-[28px]"
                        >
                          <ShoppingBag className="w-3 h-3" />
                          <span>Buy</span>
                        </button>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => updateInboxItem(item.id, { processed: !item.processed })}
                          title={item.processed ? 'Mark unprocessed' : 'Mark processed'}
                          className={`p-1.5 rounded-lg text-xs transition-colors min-w-[28px] min-h-[28px] flex items-center justify-center ${
                            item.processed
                              ? 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/40'
                              : 'text-[#7C8497] hover:text-[#20283A] hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                        >
                          <CheckCircle className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => updateInboxItem(item.id, { archived: !item.archived })}
                          title="Archive"
                          className="p-1.5 rounded-lg text-[#7C8497] hover:text-[#20283A] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors min-w-[28px] min-h-[28px] flex items-center justify-center"
                        >
                          <Archive className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteInboxItem(item.id)}
                          title="Delete"
                          className="p-1.5 rounded-lg text-[#7C8497] hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors min-w-[28px] min-h-[28px] flex items-center justify-center"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
