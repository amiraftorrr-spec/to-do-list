'use client';

import React, { useState } from 'react';
import { useTodo } from '@/context/TodoContext';
import { parseQuickTask } from '@/lib/quick-parse';
import { Plus, Calendar, Clock, Hash, Flag } from 'lucide-react';
import { formatDisplayDate } from '@/lib/date-utils';

export function QuickAddBar() {
  const { todayStr, addTask, lang, t } = useTodo();
  const [value, setValue] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const parsed = value.trim() ? parseQuickTask(value, todayStr || '') : null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!value.trim() || !parsed) return;

    addTask({
      title: parsed.title,
      dueDate: parsed.dueDate,
      dueTime: parsed.dueTime,
      priority: parsed.priority,
      category: parsed.category,
    });

    setValue('');
  };

  const hasChips = Boolean(
    parsed &&
      (parsed.detected.hasDate ||
        parsed.detected.hasTime ||
        parsed.detected.hasPriority ||
        parsed.detected.hasCategory)
  );

  return (
    <form
      onSubmit={handleSubmit}
      className="fp-surface rounded-[16px] transition-all duration-200"
      style={
        isFocused
          ? { borderColor: 'var(--fp-primary)' }
          : undefined
      }
    >
      <div className="flex items-center gap-2 p-2">
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setTimeout(() => setIsFocused(false), 180)}
          placeholder={t.quickAddPlaceholder}
          className="flex-1 px-3 py-1.5 text-xs sm:text-sm bg-transparent border-none outline-hidden text-[var(--fp-text-primary)] placeholder:text-[var(--fp-text-muted)]"
        />

        <button
          type="submit"
          disabled={!value.trim()}
          className="fp-btn-primary shrink-0 flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold cursor-pointer disabled:opacity-40"
        >
          <Plus className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{t.quickAddButton}</span>
        </button>
      </div>

      {hasChips && parsed && (
        <div className="flex flex-wrap items-center gap-1.5 px-3 pb-2.5 pt-0.5 text-[10px] fp-fade-in">
          {parsed.detected.hasDate && (
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[8px] font-medium"
              style={{
                backgroundColor: 'var(--fp-primary-soft)',
                color: 'var(--fp-primary)',
              }}
            >
              <Calendar className="w-3 h-3" />
              <span>{formatDisplayDate(parsed.dueDate, lang)}</span>
            </span>
          )}

          {parsed.detected.hasTime && (
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[8px] font-medium font-mono"
              style={{
                backgroundColor: 'var(--fp-peach)',
                color: 'var(--fp-peach-fg)',
              }}
            >
              <Clock className="w-3 h-3" />
              <span>{parsed.dueTime}</span>
            </span>
          )}

          {parsed.detected.hasCategory && (
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[8px] font-medium"
              style={{
                backgroundColor: 'var(--fp-pink)',
                color: 'var(--fp-pink-fg)',
              }}
            >
              <Hash className="w-3 h-3" />
              <span>{parsed.category}</span>
            </span>
          )}

          {parsed.detected.hasPriority && (
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[8px] font-medium"
              style={{
                backgroundColor: 'var(--fp-yellow)',
                color: 'var(--fp-yellow-fg)',
              }}
            >
              <Flag className="w-3 h-3" />
              <span>{parsed.priority}</span>
            </span>
          )}
        </div>
      )}
    </form>
  );
}
