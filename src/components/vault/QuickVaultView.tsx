import React, { useState } from 'react';
import {
  BookOpen,
  ShoppingBag,
  CheckSquare,
  Bookmark,
  Plus,
  Search,
  Pin,
  Trash2,
  Edit2,
  ExternalLink,
  RotateCcw,
  Check,
  Circle,
  Copy,
  ChevronRight,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Note, ShoppingList, PersonalChecklist, SavedLink } from '../../types';

type VaultTool = 'notes' | 'shopping' | 'checklists' | 'links';

export const QuickVaultView: React.FC = () => {
  const {
    notes,
    updateNote,
    deleteNote,
    setActiveModal,
    setEditingNote,
    shoppingLists,
    addShoppingList,
    renameShoppingList,
    deleteShoppingList,
    addShoppingItem,
    toggleShoppingItem,
    deleteShoppingItem,
    checklists,
    toggleChecklistItem,
    resetChecklist,
    deleteChecklist,
    setEditingChecklist,
    savedLinks,
    addSavedLink,
    deleteSavedLink,
  } = useApp();

  const [activeTool, setActiveTool] = useState<VaultTool>('notes');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedListId, setSelectedListId] = useState<string>(
    shoppingLists[0]?.id || ''
  );
  const [newShoppingItemName, setNewShoppingItemName] = useState('');
  const [newShoppingItemQty, setNewShoppingItemQty] = useState('');
  const [isAddingList, setIsAddingList] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [isEditingListName, setIsEditingListName] = useState(false);
  const [editingListName, setEditingListName] = useState('');
  const [copiedLinkId, setCopiedLinkId] = useState<string | null>(null);

  // Link creation state
  const [isAddingLink, setIsAddingLink] = useState(false);
  const [newLinkUrl, setNewLinkUrl] = useState('');
  const [newLinkTitle, setNewLinkTitle] = useState('');
  const [newLinkCategory, setNewLinkCategory] = useState('Personal');
  const [linkError, setLinkError] = useState('');

  // Filtered Notes
  const filteredNotes = notes
    .filter((n) => !n.archived)
    .filter(
      (n) =>
        n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        n.content.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));

  // Current active shopping list
  const currentShoppingList =
    shoppingLists.find((s) => s.id === selectedListId) || shoppingLists[0];

  const handleAddShoppingItemSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newShoppingItemName.trim() || !currentShoppingList) return;
    addShoppingItem(currentShoppingList.id, {
      name: newShoppingItemName.trim(),
      quantity: newShoppingItemQty.trim() || undefined,
    });
    setNewShoppingItemName('');
    setNewShoppingItemQty('');
  };

  const handleCreateList = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newListName.trim();
    if (!trimmed) return;
    const created = addShoppingList(trimmed);
    if (created?.id) {
      setSelectedListId(created.id);
    }
    setNewListName('');
    setIsAddingList(false);
  };

  const handleRenameList = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentShoppingList || !editingListName.trim()) return;
    renameShoppingList(currentShoppingList.id, editingListName.trim());
    setIsEditingListName(false);
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedLinkId(id);
    setTimeout(() => setCopiedLinkId(null), 2000);
  };

  return (
    <div className="space-y-5 sm:space-y-6 pb-6 pt-1 max-w-full overflow-hidden">
      {/* 1. Header & Tool Tabs */}
      <section className="bg-white dark:bg-[#202A3D] rounded-3xl p-4 sm:p-5 border border-slate-200/70 dark:border-slate-800/80 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-4">
        <div>
          <span className="text-[11px] font-semibold text-[#8297D8] uppercase tracking-wider block">
            Personal Information
          </span>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#20283A] dark:text-[#F4F6FC] mt-0.5 break-words">
            Quick Vault
          </h1>
          <p className="text-xs text-[#7C8497] dark:text-[#AAB4C8] mt-0.5 break-words">
            Your notes, shopping lists, checklists, and saved resources.
          </p>
        </div>

        {/* 4 Tool Segmented Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-2xl w-full">
          <button
            onClick={() => setActiveTool('notes')}
            className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-semibold transition-colors min-w-0 ${activeTool === 'notes'
              ? 'bg-white dark:bg-[#202A3D] text-[#20283A] dark:text-[#F4F6FC] shadow-xs'
              : 'text-[#7C8497] dark:text-[#AAB4C8] hover:text-[#20283A]'
              }`}
          >
            <BookOpen className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Notes ({notes.filter((n) => !n.archived).length})</span>
          </button>

          <button
            onClick={() => setActiveTool('shopping')}
            className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-semibold transition-colors min-w-0 ${activeTool === 'shopping'
              ? 'bg-white dark:bg-[#202A3D] text-[#20283A] dark:text-[#F4F6FC] shadow-xs'
              : 'text-[#7C8497] dark:text-[#AAB4C8] hover:text-[#20283A]'
              }`}
          >
            <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Shopping ({shoppingLists.length})</span>
          </button>

          <button
            onClick={() => setActiveTool('checklists')}
            className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-semibold transition-colors min-w-0 ${activeTool === 'checklists'
              ? 'bg-white dark:bg-[#202A3D] text-[#20283A] dark:text-[#F4F6FC] shadow-xs'
              : 'text-[#7C8497] dark:text-[#AAB4C8] hover:text-[#20283A]'
              }`}
          >
            <CheckSquare className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Checklists ({checklists.length})</span>
          </button>

          <button
            onClick={() => setActiveTool('links')}
            className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-semibold transition-colors min-w-0 ${activeTool === 'links'
              ? 'bg-white dark:bg-[#202A3D] text-[#20283A] dark:text-[#F4F6FC] shadow-xs'
              : 'text-[#7C8497] dark:text-[#AAB4C8] hover:text-[#20283A]'
              }`}
          >
            <Bookmark className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Links ({savedLinks.length})</span>
          </button>
        </div>
      </section>

      {/* 2. Tool Content Areas */}

      {/* TOOL A: NOTES */}
      {activeTool === 'notes' && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#7C8497]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search notes..."
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-white dark:bg-[#202A3D] border border-slate-200 dark:border-slate-800 text-[#20283A] dark:text-[#F4F6FC] placeholder:text-[#7C8497]"
              />
            </div>

            <button
              onClick={() => {
                setEditingNote(null);
                setActiveModal('note');
              }}
              className="flex items-center justify-center gap-1 px-3.5 py-2 rounded-xl bg-[#8297D8] text-white text-xs font-semibold hover:bg-[#6e85cf] transition-all shadow-xs shrink-0 min-h-[38px]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Note</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredNotes.map((note) => (
              <div
                key={note.id}
                className="bg-white dark:bg-[#202A3D] rounded-2xl p-4 border border-slate-200/80 dark:border-slate-800 flex flex-col justify-between hover:border-[#8297D8]/60 transition-all shadow-[0_1px_3px_rgba(0,0,0,0.02)] overflow-hidden"
              >
                <div className="min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#20283A] dark:text-[#F4F6FC] break-words flex-1">
                      {note.title}
                    </h3>
                    <button
                      onClick={() => updateNote(note.id, { pinned: !note.pinned })}
                      className={`min-w-[28px] min-h-[28px] rounded-lg flex items-center justify-center transition-colors shrink-0 ${note.pinned
                        ? 'text-[#8297D8] bg-[#E9EAF8] dark:bg-[#262E44]'
                        : 'text-slate-300 hover:text-[#7C8497]'
                        }`}
                      title={note.pinned ? 'Unpin' : 'Pin note'}
                    >
                      <Pin className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <p className="text-xs text-[#7C8497] dark:text-[#AAB4C8] whitespace-pre-line mt-2 break-words line-clamp-4 leading-relaxed">
                    {note.content}
                  </p>
                </div>

                <div className="mt-4 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-[#7C8497]">
                  <span className="truncate max-w-[120px]">{note.category}</span>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => {
                        setEditingNote(note);
                        setActiveModal('note');
                      }}
                      className="min-w-[32px] min-h-[32px] flex items-center justify-center rounded-lg text-[#7C8497] hover:text-[#20283A] dark:hover:text-[#F4F6FC]"
                      title="Edit"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => deleteNote(note.id)}
                      className="min-w-[32px] min-h-[32px] flex items-center justify-center rounded-lg text-[#7C8497] hover:text-rose-500"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TOOL B: SHOPPING LISTS */}
      {activeTool === 'shopping' && (
        <section className="space-y-4">
          {/* Lists Tab Selector */}
          <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1 no-scrollbar">
            <div className="flex items-center gap-1.5 shrink-0">
              {shoppingLists.map((list) => (
                <button
                  key={list.id}
                  onClick={() => setSelectedListId(list.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors shrink-0 ${currentShoppingList?.id === list.id
                    ? 'bg-[#8297D8] text-white shadow-xs'
                    : 'bg-white dark:bg-[#202A3D] text-[#7C8497] dark:text-[#AAB4C8] border border-slate-200 dark:border-slate-800'
                    }`}
                >
                  {list.name} ({list.items.filter((i) => !i.completed).length})
                </button>
              ))}
            </div>

            <button
              onClick={() => setIsAddingList(!isAddingList)}
              className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-[#20283A] dark:text-[#F4F6FC] hover:bg-slate-200 shrink-0 flex items-center gap-1 min-h-[32px]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New List</span>
            </button>
          </div>

          {/* New list input prompt */}
          {isAddingList && (
            <form onSubmit={handleCreateList} className="flex flex-col sm:flex-row gap-2 p-3 bg-white dark:bg-[#202A3D] rounded-2xl border border-slate-200 dark:border-slate-800">
              <input
                type="text"
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                placeholder="List name (e.g. Garden Supplies)..."
                className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-[#20283A] dark:text-[#F4F6FC]"
                autoFocus
              />
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  className="flex-1 sm:flex-initial px-3.5 py-2 bg-[#8297D8] text-white rounded-xl text-xs font-semibold"
                >
                  Create
                </button>
                <button
                  type="button"
                  onClick={() => setIsAddingList(false)}
                  className="px-3 py-2 text-xs text-[#7C8497]"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {currentShoppingList && (
            <div className="bg-white dark:bg-[#202A3D] rounded-3xl p-4 sm:p-5 border border-slate-200/80 dark:border-slate-800 space-y-4 overflow-hidden">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  {isEditingListName ? (
                    <form onSubmit={handleRenameList} className="flex items-center gap-1.5 flex-wrap max-w-sm mb-1">
                      <input
                        type="text"
                        value={editingListName}
                        onChange={(e) => setEditingListName(e.target.value)}
                        className="px-2.5 py-1 text-sm font-bold rounded-xl border border-[#8297D8] bg-slate-50 dark:bg-slate-800 text-[#20283A] dark:text-[#F4F6FC] focus:outline-none"
                        autoFocus
                      />
                      <button
                        type="submit"
                        className="px-2.5 py-1 bg-[#8297D8] text-white rounded-lg text-xs font-semibold hover:bg-[#6e85cf]"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsEditingListName(false)}
                        className="px-2 py-1 text-xs text-[#7C8497] hover:text-[#20283A]"
                      >
                        Cancel
                      </button>
                    </form>
                  ) : (
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-[#20283A] dark:text-[#F4F6FC] break-words">
                        {currentShoppingList.name}
                      </h3>
                      <button
                        onClick={() => {
                          setEditingListName(currentShoppingList.name);
                          setIsEditingListName(true);
                        }}
                        className="p-1 rounded-lg text-slate-400 hover:text-[#8297D8] transition-colors"
                        title="Rename shopping list"
                        aria-label="Rename shopping list"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                  <span className="text-xs text-[#7C8497]">
                    {currentShoppingList.items.filter((i) => !i.completed).length} items remaining
                  </span>
                </div>

                <button
                  onClick={() => {
                    if (window.confirm(`Delete list "${currentShoppingList.name}" and all of its items?`)) {
                      const remaining = shoppingLists.filter((s) => s.id !== currentShoppingList.id);
                      deleteShoppingList(currentShoppingList.id);
                      setSelectedListId(remaining[0]?.id || '');
                      setIsEditingListName(false);
                    }
                  }}
                  className="text-xs text-rose-500 hover:underline flex items-center gap-1 shrink-0 min-h-[32px] px-1"
                  title="Delete this shopping list"
                  aria-label={`Delete ${currentShoppingList.name}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete List</span>
                </button>
              </div>

              {/* Add Item Form (Responsive so inputs never squeeze) */}
              <form onSubmit={handleAddShoppingItemSubmit} className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={newShoppingItemName}
                  onChange={(e) => setNewShoppingItemName(e.target.value)}
                  placeholder="Item name (e.g. Oat milk)..."
                  className="flex-1 px-3.5 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-[#20283A] dark:text-[#F4F6FC] min-w-0"
                />
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newShoppingItemQty}
                    onChange={(e) => setNewShoppingItemQty(e.target.value)}
                    placeholder="Qty (2 cartons)"
                    className="flex-1 sm:w-28 px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-[#20283A] dark:text-[#F4F6FC]"
                  />
                  <button
                    type="submit"
                    disabled={!newShoppingItemName.trim()}
                    className="px-4 py-2 bg-[#8297D8] text-white rounded-xl text-xs font-semibold disabled:opacity-40 shrink-0 min-h-[36px]"
                  >
                    Add
                  </button>
                </div>
              </form>

              {/* Active Items */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-[#7C8497] uppercase tracking-wider">
                  To Buy
                </div>
                {currentShoppingList.items.filter((i) => !i.completed).length === 0 ? (
                  <p className="text-xs text-[#7C8497] py-2">All items marked as purchased!</p>
                ) : (
                  currentShoppingList.items
                    .filter((i) => !i.completed)
                    .map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 group transition-colors gap-2"
                      >
                        <div
                          onClick={() => toggleShoppingItem(currentShoppingList.id, item.id)}
                          className="flex items-center gap-2.5 cursor-pointer flex-1 min-w-0"
                        >
                          <Circle className="w-4 h-4 text-[#7C8497] group-hover:text-[#8297D8] shrink-0" />
                          <span className="text-xs font-medium text-[#20283A] dark:text-[#F4F6FC] break-words flex-1">
                            {item.name}
                          </span>
                          {item.quantity && (
                            <span className="text-[11px] text-[#7C8497] shrink-0">
                              ({item.quantity})
                            </span>
                          )}
                        </div>
                        <button
                          onClick={() => deleteShoppingItem(currentShoppingList.id, item.id)}
                          className="text-slate-300 hover:text-rose-500 min-w-[32px] min-h-[32px] flex items-center justify-center shrink-0"
                          aria-label={`Delete ${item.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))
                )}
              </div>

              {/* Completed Items */}
              {currentShoppingList.items.filter((i) => i.completed).length > 0 && (
                <div className="space-y-1.5 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <div className="text-[11px] font-semibold text-[#7C8497] uppercase tracking-wider">
                    Purchased ({currentShoppingList.items.filter((i) => i.completed).length})
                  </div>
                  {currentShoppingList.items
                    .filter((i) => i.completed)
                    .map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between p-2 rounded-xl text-slate-400 group transition-colors gap-2"
                      >
                        <div
                          onClick={() => toggleShoppingItem(currentShoppingList.id, item.id)}
                          className="flex items-center gap-2.5 cursor-pointer flex-1 min-w-0 line-through"
                        >
                          <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                          <span className="text-xs break-words flex-1">{item.name}</span>
                          {item.quantity && (
                            <span className="text-[11px] shrink-0">({item.quantity})</span>
                          )}
                        </div>
                        <button
                          onClick={() => deleteShoppingItem(currentShoppingList.id, item.id)}
                          className="text-slate-300 hover:text-rose-500 min-w-[32px] min-h-[32px] flex items-center justify-center shrink-0"
                          aria-label={`Delete ${item.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}

          {!currentShoppingList && (
            <div className="bg-white dark:bg-[#202A3D] rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#EAF0FC] dark:bg-[#23314A] text-[#8297D8] flex items-center justify-center mx-auto">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-[#20283A] dark:text-[#F4F6FC]">
                No shopping lists
              </h3>
              <p className="text-xs text-[#7C8497] dark:text-[#AAB4C8] max-w-sm mx-auto leading-relaxed">
                Create grocery lists, errands, or supply checklists.
              </p>
              <button
                onClick={() => setIsAddingList(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#8297D8] text-white text-xs font-semibold hover:bg-[#6e85cf] transition-all shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create Shopping List</span>
              </button>
            </div>
          )}
        </section>
      )}

      {/* TOOL C: PERSONAL CHECKLISTS (REUSABLE TEMPLATES) */}
      {activeTool === 'checklists' && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
            <div>
              <h2 className="text-base font-semibold text-[#20283A] dark:text-[#F4F6FC] truncate">
                Reusable Checklists
              </h2>
              <p className="text-xs text-[#7C8497] dark:text-[#AAB4C8]">
                Templates and routines you can complete, reset, and reuse anytime
              </p>
            </div>

            <button
              onClick={() => {
                setEditingChecklist(null);
                setActiveModal('checklist');
              }}
              className="flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#8297D8] text-white text-xs font-semibold hover:bg-[#6e85cf] transition-all shadow-xs shrink-0 min-h-[38px]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Checklist</span>
            </button>
          </div>

          {checklists.length === 0 ? (
            <div className="bg-white dark:bg-[#202A3D] rounded-3xl p-8 border border-slate-200/80 dark:border-slate-800 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#EAF0FC] dark:bg-[#23314A] text-[#8297D8] flex items-center justify-center mx-auto">
                <CheckSquare className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-[#20283A] dark:text-[#F4F6FC]">
                No checklists yet
              </h3>
              <p className="text-xs text-[#7C8497] dark:text-[#AAB4C8] max-w-sm mx-auto leading-relaxed">
                Create routines, packing lists, or sanctuary reset checklists that you can complete and reuse.
              </p>
              <button
                onClick={() => {
                  setEditingChecklist(null);
                  setActiveModal('checklist');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#8297D8] text-white text-xs font-semibold hover:bg-[#6e85cf] transition-all shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create Checklist</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {checklists.map((checklist) => {
                const completedCount = checklist.items.filter((i) => i.done).length;
                const total = checklist.items.length;
                const pct = total > 0 ? Math.round((completedCount / total) * 100) : 0;

                return (
                  <div
                    key={checklist.id}
                    className="bg-white dark:bg-[#202A3D] rounded-3xl p-4 sm:p-5 border border-slate-200/80 dark:border-slate-800 space-y-3 sm:space-y-4 shadow-[0_1px_3px_rgba(0,0,0,0.02)] overflow-hidden"
                  >
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-base font-bold text-[#20283A] dark:text-[#F4F6FC] break-words">
                            {checklist.title}
                          </h3>
                          {checklist.category && (
                            <span className="text-[10px] text-[#8297D8] font-semibold bg-[#EAF0FC] dark:bg-[#23314A] px-2 py-0.5 rounded-md shrink-0">
                              {checklist.category}
                            </span>
                          )}
                        </div>
                        {checklist.description && (
                          <p className="text-xs text-[#7C8497] dark:text-[#AAB4C8] mt-0.5 break-words leading-relaxed">
                            {checklist.description}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => resetChecklist(checklist.id)}
                          title="Reset Checklist"
                          aria-label={`Reset ${checklist.title}`}
                          className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs text-[#20283A] dark:text-[#F4F6FC] flex items-center gap-1 transition-colors shrink-0 min-h-[34px]"
                        >
                          <RotateCcw className="w-3.5 h-3.5 text-[#7C8497]" />
                          <span className="hidden sm:inline">Reset</span>
                        </button>
                        <button
                          onClick={() => {
                            setEditingChecklist(checklist);
                            setActiveModal('checklist');
                          }}
                          title="Edit Checklist"
                          aria-label={`Edit ${checklist.title}`}
                          className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs text-[#20283A] dark:text-[#F4F6FC] flex items-center gap-1 transition-colors shrink-0 min-h-[34px]"
                        >
                          <Edit2 className="w-3.5 h-3.5 text-[#7C8497]" />
                          <span className="hidden sm:inline">Edit</span>
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`Delete checklist "${checklist.title}"?`)) {
                              deleteChecklist(checklist.id);
                            }
                          }}
                          title="Delete Checklist"
                          aria-label={`Delete ${checklist.title}`}
                          className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors shrink-0 min-h-[34px] min-w-[34px] flex items-center justify-center"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Progress bar */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-[#7C8497]">
                        <span>Progress</span>
                        <span className="tabular-nums font-medium">
                          {completedCount} of {total} completed ({pct}%)
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#8297D8] transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    {/* Checklist Items */}
                    <div className="space-y-1.5 pt-1">
                      {checklist.items.map((item) => (
                        <div
                          key={item.id}
                          onClick={() => toggleChecklistItem(checklist.id, item.id)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              toggleChecklistItem(checklist.id, item.id);
                            }
                          }}
                          className={`p-2.5 rounded-xl flex items-start gap-2.5 cursor-pointer transition-colors ${item.done
                            ? 'bg-slate-50 dark:bg-slate-900/40 opacity-70'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                            }`}
                        >
                          <div className="mt-0.5 shrink-0">
                            {item.done ? (
                              <Check className="w-4 h-4 text-emerald-500 stroke-[2.5]" />
                            ) : (
                              <Circle className="w-4 h-4 text-slate-300 stroke-[2]" />
                            )}
                          </div>
                          <span
                            className={`text-xs break-words leading-relaxed flex-1 select-none ${item.done
                              ? 'line-through text-[#7C8497]'
                              : 'text-[#20283A] dark:text-[#F4F6FC]'
                              }`}
                          >
                            {item.text}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* TOOL D: SAVED LINKS */}
      {activeTool === 'links' && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-[#20283A] dark:text-[#F4F6FC] truncate">
              Saved Links & Resources
            </h2>
            <button
              onClick={() => setIsAddingLink(!isAddingLink)}
              className="px-3 py-1.5 rounded-xl bg-[#8297D8] text-white text-xs font-semibold flex items-center gap-1 shrink-0 min-h-[36px]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Link</span>
            </button>
          </div>

          {isAddingLink && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const rawUrl = newLinkUrl.trim();
                if (!rawUrl) {
                  setLinkError('Please enter a website link (URL).');
                  return;
                }

                let normalizedUrl = rawUrl;
                if (!/^https?:\/\//i.test(normalizedUrl)) {
                  normalizedUrl = 'https://' + normalizedUrl;
                }

                try {
                  const parsed = new URL(normalizedUrl);
                  if (!parsed.hostname || !parsed.hostname.includes('.')) {
                    throw new Error('Invalid host');
                  }
                } catch {
                  setLinkError('Please enter a valid link address (e.g. https://example.com).');
                  return;
                }

                addSavedLink({
                  url: normalizedUrl,
                  title: newLinkTitle.trim() || normalizedUrl,
                  description: 'Saved resource',
                  category: newLinkCategory,
                });
                setNewLinkUrl('');
                setNewLinkTitle('');
                setLinkError('');
                setIsAddingLink(false);
              }}
              className="p-4 bg-white dark:bg-[#202A3D] rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2.5 overflow-hidden"
            >
              {linkError && (
                <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-600 dark:text-rose-400">
                  {linkError}
                </div>
              )}
              <input
                type="text"
                value={newLinkUrl}
                onChange={(e) => {
                  setNewLinkUrl(e.target.value);
                  if (linkError) setLinkError('');
                }}
                placeholder="https://example.com or example.com"
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-[#20283A] dark:text-[#F4F6FC] focus:outline-none focus:ring-2 focus:ring-[#8297D8]"
                autoFocus
              />
              <input
                type="text"
                value={newLinkTitle}
                onChange={(e) => setNewLinkTitle(e.target.value)}
                placeholder="Title or description (optional)..."
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-[#20283A] dark:text-[#F4F6FC] focus:outline-none focus:ring-2 focus:ring-[#8297D8]"
              />
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setLinkError('');
                    setIsAddingLink(false);
                  }}
                  className="px-3 py-1.5 text-xs text-[#7C8497] hover:text-[#20283A]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-[#8297D8] text-white rounded-xl text-xs font-semibold hover:bg-[#6e85cf] min-h-[36px]"
                >
                  Save Link
                </button>
              </div>
            </form>
          )}

          {savedLinks.length === 0 ? (
            <div className="bg-white dark:bg-[#202A3D] rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#EAF0FC] dark:bg-[#23314A] text-[#8297D8] flex items-center justify-center mx-auto">
                <Bookmark className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-[#20283A] dark:text-[#F4F6FC]">
                No saved links yet
              </h3>
              <p className="text-xs text-[#7C8497] dark:text-[#AAB4C8] max-w-sm mx-auto leading-relaxed">
                Save useful articles, documentation, or websites you want to keep handy.
              </p>
              <button
                onClick={() => setIsAddingLink(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#8297D8] text-white text-xs font-semibold hover:bg-[#6e85cf] transition-all shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Link</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {savedLinks.map((link) => (
              <div
                key={link.id}
                className="bg-white dark:bg-[#202A3D] rounded-2xl p-4 border border-slate-200/80 dark:border-slate-800 hover:border-[#8297D8]/60 transition-all flex flex-col justify-between overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.02)]"
              >
                <div className="min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-xs sm:text-sm font-semibold text-[#20283A] dark:text-[#F4F6FC] break-words flex-1">
                      {link.title}
                    </h3>
                    <button
                      onClick={() => deleteSavedLink(link.id)}
                      className="text-slate-300 hover:text-rose-500 min-w-[28px] min-h-[28px] flex items-center justify-center shrink-0"
                      aria-label={`Delete link ${link.title}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-[11px] text-[#7C8497] dark:text-[#AAB4C8] mt-1 break-words line-clamp-2 leading-relaxed">
                    {link.description}
                  </p>
                </div>

                <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] gap-2">
                  <span className="text-[#8297D8] font-medium truncate">{link.category}</span>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => copyToClipboard(link.url, link.id)}
                      className="text-[#7C8497] hover:text-[#20283A] dark:hover:text-[#F4F6FC] flex items-center gap-1 min-h-[28px] px-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      title="Copy URL"
                    >
                      {copiedLinkId === link.id ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-500" />
                          <span className="text-emerald-500">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#8297D8] hover:underline flex items-center gap-0.5 min-h-[28px] px-1 font-medium"
                    >
                      <span>Open</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
          )}
        </section>
      )}
    </div>
  );
};
