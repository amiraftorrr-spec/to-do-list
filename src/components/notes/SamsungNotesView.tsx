'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useTodo } from '@/context/TodoContext';
import { Note, NoteColor } from '@/types/todo';
import {
  Search,
  Plus,
  Pin,
  Trash2,
  ArrowRight,
  ArrowLeft,
  LayoutGrid,
  List,
  StickyNote,
  Check,
  X,
} from 'lucide-react';
import { triggerHaptic } from '@/lib/haptics';

const NOTE_COLORS: {
  id: NoteColor;
  labelFa: string;
  labelEn: string;
  cardClass: string;
  editorClass: string;
  dotColor: string;
}[] = [
  {
    id: 'default',
    labelFa: 'ساده',
    labelEn: 'Default',
    cardClass:
      'bg-[var(--fp-surface)] border-[var(--fp-border)]',
    editorClass: 'bg-[var(--fp-surface)]',
    dotColor: '#A99AF5',
  },
  {
    id: 'rose',
    labelFa: 'صورتی',
    labelEn: 'Pink',
    cardClass:
      'bg-[#F7CDE2]/35 dark:bg-[#EAA6CB]/12 border-[#F7CDE2] dark:border-[#EAA6CB]/30',
    editorClass: 'bg-[#FDF4F9] dark:bg-[#241E2B]',
    dotColor: '#F7CDE2',
  },
  {
    id: 'emerald',
    labelFa: 'نعنایی',
    labelEn: 'Mint',
    cardClass:
      'bg-[#BDEBD9]/35 dark:bg-[#80D8B8]/12 border-[#BDEBD9] dark:border-[#80D8B8]/30',
    editorClass: 'bg-[#F3FBF8] dark:bg-[#1B2829]',
    dotColor: '#BDEBD9',
  },
  {
    id: 'sky',
    labelFa: 'هلویی',
    labelEn: 'Peach',
    cardClass:
      'bg-[#FFD6BF]/35 dark:bg-[#FFB995]/12 border-[#FFD6BF] dark:border-[#FFB995]/30',
    editorClass: 'bg-[#FFF8F4] dark:bg-[#292023]',
    dotColor: '#FFD6BF',
  },
  {
    id: 'amber',
    labelFa: 'زرد ملایم',
    labelEn: 'Yellow',
    cardClass:
      'bg-[#FFE8A3]/40 dark:bg-[#F7D77D]/12 border-[#FFE8A3] dark:border-[#F7D77D]/30',
    editorClass: 'bg-[#FFFCF2] dark:bg-[#28241E]',
    dotColor: '#FFE8A3',
  },
  {
    id: 'violet',
    labelFa: 'یاسی',
    labelEn: 'Lavender',
    cardClass:
      'bg-[#A99AF5]/20 dark:bg-[#B9ABFF]/12 border-[#A99AF5]/50 dark:border-[#B9ABFF]/30',
    editorClass: 'bg-[#F6F5FE] dark:bg-[#232136]',
    dotColor: '#A99AF5',
  },
];

function getColorMeta(color?: NoteColor) {
  return NOTE_COLORS.find((c) => c.id === color) || NOTE_COLORS[0];
}

function formatNoteDate(iso: string, isRtl: boolean): string {
  try {
    const d = new Date(iso);
    if (isRtl) {
      const dateStr = d.toLocaleDateString('fa-IR-u-ca-persian', {
        day: 'numeric',
        month: 'short',
      });
      const timeStr = d.toLocaleTimeString('fa-IR', {
        hour: '2-digit',
        minute: '2-digit',
      });
      return `${dateStr} • ${timeStr}`;
    }
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export function SamsungNotesView() {
  const { notes, addNote, updateNote, deleteNote, togglePinNote, lang } = useTodo();
  const isRtl = lang === 'fa';

  const [localSearch, setLocalSearch] = useState('');
  const [layoutMode, setLayoutMode] = useState<'grid' | 'list'>('grid');

  // Editor state
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftContent, setDraftContent] = useState('');
  const [draftColor, setDraftColor] = useState<NoteColor>('default');
  const [draftPinned, setDraftPinned] = useState(false);
  const [draftUpdatedAt, setDraftUpdatedAt] = useState<string>('');

  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditorOpen && !activeNoteId) {
      setTimeout(() => titleInputRef.current?.focus(), 80);
    }
  }, [isEditorOpen, activeNoteId]);

  const openNewNote = () => {
    triggerHaptic('light');
    setActiveNoteId(null);
    setDraftTitle('');
    setDraftContent('');
    setDraftColor('default');
    setDraftPinned(false);
    setDraftUpdatedAt(new Date().toISOString());
    setIsEditorOpen(true);
  };

  const openExistingNote = (note: Note) => {
    triggerHaptic('light');
    setActiveNoteId(note.id);
    setDraftTitle(note.title);
    setDraftContent(note.content);
    setDraftColor(note.color || 'default');
    setDraftPinned(Boolean(note.pinned));
    setDraftUpdatedAt(note.updatedAt);
    setIsEditorOpen(true);
  };

  const handleSaveAndClose = () => {
    const cleanTitle = draftTitle.trim();
    const cleanContent = draftContent.trim();

    if (activeNoteId) {
      if (!cleanTitle && !cleanContent) {
        deleteNote(activeNoteId);
      } else {
        updateNote(activeNoteId, {
          title: cleanTitle || (isRtl ? 'یادداشت بدون عنوان' : 'Untitled Note'),
          content: draftContent,
          color: draftColor,
          pinned: draftPinned,
        });
      }
    } else if (cleanTitle || cleanContent) {
      addNote({
        title: cleanTitle || (isRtl ? 'یادداشت بدون عنوان' : 'Untitled Note'),
        content: draftContent,
        color: draftColor,
        pinned: draftPinned,
      });
    }

    triggerHaptic('success');
    setIsEditorOpen(false);
    setActiveNoteId(null);
  };

  const handleDeleteFromEditor = () => {
    if (activeNoteId) {
      deleteNote(activeNoteId);
    }
    setIsEditorOpen(false);
    setActiveNoteId(null);
  };

  const filteredNotes = useMemo(() => {
    const q = localSearch.trim().toLowerCase();
    const sorted = [...notes].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
    if (!q) return sorted;
    return sorted.filter(
      (n) =>
        n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q)
    );
  }, [notes, localSearch]);

  const pinnedNotes = useMemo(
    () => filteredNotes.filter((n) => n.pinned),
    [filteredNotes]
  );
  const regularNotes = useMemo(
    () => filteredNotes.filter((n) => !n.pinned),
    [filteredNotes]
  );

  const renderNoteCard = (note: Note) => {
    const colorMeta = getColorMeta(note.color);
    return (
      <div
        key={note.id}
        onClick={() => openExistingNote(note)}
        className={`group relative rounded-[20px] border p-4 cursor-pointer transition-all duration-150 hover:shadow-md active:scale-[0.98] flex flex-col justify-between ${
          layoutMode === 'grid' ? 'min-h-[148px]' : 'min-h-[88px]'
        } ${colorMeta.cardClass}`}
      >
        <div>
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 line-clamp-2 leading-snug">
              {note.title || (isRtl ? 'بدون عنوان' : 'Untitled')}
            </h3>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  togglePinNote(note.id);
                }}
                className={`p-1 rounded-lg transition-colors cursor-pointer ${
                  note.pinned
                    ? 'text-amber-500 bg-amber-500/10'
                    : 'text-slate-400 opacity-0 group-hover:opacity-100 hover:bg-slate-200/60 dark:hover:bg-slate-800'
                }`}
                title={isRtl ? (note.pinned ? 'برداشتن پین' : 'پین کردن') : 'Pin'}
              >
                <Pin className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  deleteNote(note.id);
                }}
                className="p-1 rounded-lg text-slate-400 opacity-0 group-hover:opacity-100 hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                title={isRtl ? 'حذف یادداشت' : 'Delete'}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {note.content && (
            <p
              className={`text-xs text-slate-600 dark:text-slate-400 whitespace-pre-wrap leading-relaxed ${
                layoutMode === 'grid' ? 'line-clamp-4' : 'line-clamp-2'
              }`}
            >
              {note.content}
            </p>
          )}
        </div>

        <div className="mt-3 pt-2 border-t border-slate-200/50 dark:border-slate-800/60 flex items-center justify-between text-[10px] text-slate-400 dark:text-slate-500">
          <span>{formatNoteDate(note.updatedAt, isRtl)}</span>
          {note.pinned && (
            <span className="text-amber-500 font-medium">
              {isRtl ? 'پین‌شده' : 'Pinned'}
            </span>
          )}
        </div>
      </div>
    );
  };

  const editorColorMeta = getColorMeta(draftColor);

  return (
    <div className="max-w-4xl mx-auto space-y-5 pb-12">
      {/* Samsung Notes Top Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 rtl:left-auto rtl:right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder={isRtl ? 'جستجو در تیتر و متن یادداشت‌ها...' : 'Search notes...'}
            className="w-full text-xs pl-9 rtl:pl-8 rtl:pr-9 pr-8 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-hidden focus:border-indigo-500 transition-colors shadow-2xs"
          />
          {localSearch && (
            <button
              type="button"
              onClick={() => setLocalSearch('')}
              className="absolute right-3 rtl:right-auto rtl:left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2">
          <div className="flex items-center bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-1">
            <button
              type="button"
              onClick={() => setLayoutMode('grid')}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                layoutMode === 'grid'
                  ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-2xs'
                  : 'text-slate-400 hover:text-slate-600'
              }`}
              title={isRtl ? 'نمایش شبکه‌ای' : 'Grid view'}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setLayoutMode('list')}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                layoutMode === 'list'
                  ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-2xs'
                  : 'text-slate-400 hover:text-slate-600'
              }`}
              title={isRtl ? 'نمایش لیستی' : 'List view'}
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={openNewNote}
            className="fp-btn-primary flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{isRtl ? 'یادداشت جدید' : 'New Note'}</span>
          </button>
        </div>
      </div>

      {/* Empty State */}
      {filteredNotes.length === 0 ? (
        <div className="rounded-[24px] border border-dashed border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/40 p-10 flex flex-col items-center justify-center text-center">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 mb-3">
            <StickyNote className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
            {localSearch
              ? isRtl
                ? 'یادداشتی با این عبارت پیدا نشد'
                : 'No matching notes found'
              : isRtl
                ? 'هنوز یادداشتی ننوشته‌اید'
                : 'No notes yet'}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xs">
            {isRtl
              ? 'ایده‌ها، لیست خرید یا مطالب مهم خود را با موضوع دلخواه اینجا بنویسید.'
              : 'Capture your ideas, quick thoughts, or memos with a title and body.'}
          </p>
          {!localSearch && (
            <button
              type="button"
              onClick={openNewNote}
              className="mt-4 flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer active:scale-95 transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isRtl ? 'نوشتن اولین یادداشت' : 'Create First Note'}</span>
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Pinned Notes */}
          {pinnedNotes.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center gap-1.5 px-1 text-[11px] font-semibold text-amber-500">
                <Pin className="w-3.5 h-3.5" />
                <span>{isRtl ? 'پین‌شده‌ها' : 'Pinned'}</span>
              </div>
              <div
                className={
                  layoutMode === 'grid'
                    ? 'grid grid-cols-2 sm:grid-cols-3 gap-3'
                    : 'flex flex-col gap-2.5'
                }
              >
                {pinnedNotes.map(renderNoteCard)}
              </div>
            </div>
          )}

          {/* Other Notes */}
          {regularNotes.length > 0 && (
            <div className="space-y-2.5">
              {pinnedNotes.length > 0 && (
                <p className="px-1 text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                  {isRtl ? 'سایر یادداشت‌ها' : 'Notes'}
                </p>
              )}
              <div
                className={
                  layoutMode === 'grid'
                    ? 'grid grid-cols-2 sm:grid-cols-3 gap-3'
                    : 'flex flex-col gap-2.5'
                }
              >
                {regularNotes.map(renderNoteCard)}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Full-Screen Samsung Notes Style Editor */}
      {isEditorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs sm:p-6 animate-in fade-in duration-150">
          <div
            className={`w-full h-full sm:h-[85vh] sm:max-w-2xl sm:rounded-[28px] border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden transition-colors ${editorColorMeta.editorClass}`}
          >
            {/* Editor Top Bar */}
            <div className="px-4 py-3 border-b border-slate-200/70 dark:border-slate-800/70 flex items-center justify-between gap-2 shrink-0">
              <button
                type="button"
                onClick={handleSaveAndClose}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
              >
                {isRtl ? (
                  <ArrowRight className="w-4 h-4" />
                ) : (
                  <ArrowLeft className="w-4 h-4" />
                )}
                <span>{isRtl ? 'ذخیره و بازگشت' : 'Save & Back'}</span>
              </button>

              <div className="flex items-center gap-1.5">
                {/* Color Picker Dots */}
                <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[var(--fp-surface-subtle)] border border-[var(--fp-border)]">
                  {NOTE_COLORS.map((c) => (
                    <button
                      type="button"
                      key={c.id}
                      onClick={() => setDraftColor(c.id)}
                      className={`w-4 h-4 rounded-full cursor-pointer transition-transform ${
                        draftColor === c.id
                          ? 'ring-2 ring-[var(--fp-primary)] ring-offset-1 scale-110'
                          : 'opacity-80 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: c.dotColor }}
                      title={isRtl ? c.labelFa : c.labelEn}
                    />
                  ))}
                </div>

                {/* Pin Button */}
                <button
                  type="button"
                  onClick={() => setDraftPinned((p) => !p)}
                  className={`p-2 rounded-xl transition-colors cursor-pointer ${
                    draftPinned
                      ? 'bg-amber-500/15 text-amber-500'
                      : 'text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800'
                  }`}
                  title={isRtl ? 'پین کردن یادداشت' : 'Pin note'}
                >
                  <Pin className="w-4 h-4" />
                </button>

                {/* Delete Button */}
                {activeNoteId && (
                  <button
                    type="button"
                    onClick={handleDeleteFromEditor}
                    className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                    title={isRtl ? 'حذف یادداشت' : 'Delete note'}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}

                {/* Confirm Save Button */}
                <button
                  type="button"
                  onClick={handleSaveAndClose}
                  className="fp-btn-primary flex items-center gap-1 px-3 py-1.5 text-xs font-semibold cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{isRtl ? 'ذخیره' : 'Done'}</span>
                </button>
              </div>
            </div>

            {/* Samsung Notes Paper Area */}
            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6 flex flex-col">
              <input
                ref={titleInputRef}
                type="text"
                value={draftTitle}
                onChange={(e) => setDraftTitle(e.target.value)}
                placeholder={isRtl ? 'موضوع یا تیتر یادداشت...' : 'Title / Subject...'}
                className="w-full bg-transparent text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-50 placeholder:text-slate-400/70 focus:outline-hidden pb-2"
              />

              <p className="text-[11px] text-slate-400 dark:text-slate-500 pb-4 border-b border-slate-200/60 dark:border-slate-800/60 mb-4">
                {formatNoteDate(draftUpdatedAt || new Date().toISOString(), isRtl)}
              </p>

              <textarea
                value={draftContent}
                onChange={(e) => setDraftContent(e.target.value)}
                placeholder={
                  isRtl
                    ? 'متن یادداشت خود را اینجا بنویسید...'
                    : 'Start writing your note...'
                }
                className="w-full flex-1 min-h-[260px] bg-transparent text-sm sm:text-[15px] text-slate-700 dark:text-slate-200 placeholder:text-slate-400/70 leading-relaxed resize-none focus:outline-hidden"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
