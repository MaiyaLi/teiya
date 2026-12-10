import React, { useState, useEffect } from 'react';
import { X, Pin } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const NoteModal: React.FC = () => {
  const { activeModal, setActiveModal, editingNote, setEditingNote, addNote, updateNote } = useApp();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('Personal');
  const [pinned, setPinned] = useState(false);

  useEffect(() => {
    if (editingNote) {
      setTitle(editingNote.title);
      setContent(editingNote.content);
      setCategory(editingNote.category);
      setPinned(editingNote.pinned);
    } else {
      setTitle('');
      setContent('');
      setCategory('Personal');
      setPinned(false);
    }
  }, [editingNote, activeModal]);

  if (activeModal !== 'note') return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() && !content.trim()) return;

    if (editingNote) {
      updateNote(editingNote.id, {
        title: title.trim() || 'Untitled Note',
        content: content.trim(),
        category,
        pinned,
      });
    } else {
      addNote({
        title: title.trim() || 'Untitled Note',
        content: content.trim(),
        category,
        pinned,
        archived: false,
      });
    }

    setEditingNote(null);
    setActiveModal('none');
  };

  const handleClose = () => {
    setEditingNote(null);
    setActiveModal('none');
  };

  const CATEGORIES = ['Personal', 'Work', 'Health', 'Ideas', 'Reading'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#151C2B] rounded-3xl w-full max-w-md max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between shrink-0">
          <div className="min-w-0 pr-2">
            <h2 className="text-sm sm:text-base font-bold text-[#20283A] dark:text-[#F4F6FC] truncate">
              {editingNote ? 'Edit Note' : 'New Note'}
            </h2>
            <p className="text-[11px] text-[#7C8497] dark:text-[#AAB4C8] truncate">
              Capture your quiet thoughts
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setPinned(!pinned)}
              className={`p-1.5 rounded-xl transition-colors ${
                pinned
                  ? 'bg-[#E9EAF8] dark:bg-[#262E44] text-[#8297D8]'
                  : 'text-[#7C8497] hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
              title={pinned ? 'Pinned to top' : 'Pin note'}
              aria-label="Toggle pin"
            >
              <Pin className="w-4 h-4" />
            </button>
            <button
              onClick={handleClose}
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#7C8497] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#20283A] dark:text-[#F4F6FC] mb-1">
              Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Note title..."
              className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[#20283A] dark:text-[#F4F6FC] focus:outline-none focus:ring-2 focus:ring-[#8297D8]"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#20283A] dark:text-[#F4F6FC] mb-1">
              Content
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={6}
              placeholder="Write your thoughts..."
              className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[#20283A] dark:text-[#F4F6FC] focus:outline-none focus:ring-2 focus:ring-[#8297D8] leading-relaxed resize-y min-h-[120px] max-h-[35vh]"
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-semibold text-[#20283A] dark:text-[#F4F6FC] mb-1.5">
              Category
            </label>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-2.5 py-1 rounded-lg text-xs transition-colors ${
                    category === cat
                      ? 'bg-[#8297D8] text-white font-medium shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-[#7C8497] dark:text-[#AAB4C8] hover:text-[#20283A]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="pt-2 flex items-center gap-2">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-[#7C8497] hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-2 py-2.5 rounded-xl bg-[#8297D8] text-white text-xs font-semibold hover:bg-[#6e85cf] transition-all shadow-xs"
            >
              {editingNote ? 'Save Note' : 'Create Note'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
