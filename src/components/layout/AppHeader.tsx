'use client';

import React from 'react';
import { useTodo } from '@/context/TodoContext';
import { Priority } from '@/types/todo';
import { Search, Plus, X, Sun, Moon, Menu } from 'lucide-react';
import { formatDisplayDate } from '@/lib/date-utils';

export function AppHeader({ onOpenMobileMenu }: { onOpenMobileMenu?: () => void }) {
  const {
    todayStr,
    viewMode,
    searchQuery,
    setSearchQuery,
    selectedPriority,
    setSelectedPriority,
    openCreateModal,
    lang,
    toggleLanguage,
    theme,
    toggleTheme,
    t,
  } = useTodo();

  const dateHeading = todayStr ? formatDisplayDate(todayStr, lang) : '';

  const getTitle = () => {
    switch (viewMode) {
      case 'today':
        return t.todayHeading;
      case 'upcoming':
        return t.plannerHeading;
      case 'review':
        return t.reviewHeading;
      case 'notes':
        return t.notesHeading;
      case 'completed':
        return t.completedHeading;
      case 'all':
      default:
        return t.allHeading;
    }
  };

  const getSubtitle = () => {
    switch (viewMode) {
      case 'today':
        return t.todaySubtitle;
      case 'upcoming':
        return t.plannerSubtitle;
      case 'review':
        return t.reviewSubtitle;
      case 'notes':
        return t.notesSubtitle;
      case 'completed':
        return t.completedSubtitle;
      case 'all':
      default:
        return t.allSubtitle;
    }
  };

  const priorities: { value: Priority | 'All'; label: string }[] = [
    { value: 'All', label: t.allFilter },
    { value: 'urgent', label: t.priorityUrgent },
    { value: 'high', label: t.priorityHigh },
    { value: 'medium', label: t.priorityMedium },
    { value: 'low', label: t.priorityLow },
  ];

  return (
    <header
      className="border-b border-[var(--fp-border)] bg-[var(--fp-surface)] sticky top-0 z-20 px-5 md:px-8 py-3.5 space-y-3 transition-colors"
      style={{
        paddingTop: 'max(env(safe-area-inset-top, 0px), 0.875rem)',
      }}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              type="button"
              onClick={onOpenMobileMenu}
              className="md:hidden p-1.5 -ms-1.5 rounded-[10px] text-[var(--fp-text-secondary)] hover:bg-[var(--fp-surface-subtle)] transition-colors cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h2 className="text-lg md:text-2xl font-bold tracking-tight text-[var(--fp-text-primary)] truncate">
              {getTitle()}
            </h2>
            {dateHeading && (
              <span className="text-[11px] font-medium px-2 py-0.5 rounded-[8px] bg-[var(--fp-surface-subtle)] text-[var(--fp-text-muted)]">
                {dateHeading}
              </span>
            )}
          </div>
          <p className="hidden sm:block text-xs text-[var(--fp-text-muted)] mt-0.5 truncate">
            {getSubtitle()}
          </p>
        </div>

        {/* Right actions: Light/Dark toggle, Language toggle, New Task */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              toggleTheme({
                clientX: rect.left + rect.width / 2,
                clientY: rect.top + rect.height / 2,
              });
            }}
            className="w-9 h-9 rounded-[12px] flex items-center justify-center cursor-pointer transition-colors bg-[var(--fp-surface-subtle)] text-[var(--fp-text-secondary)] hover:text-[var(--fp-text-primary)] border border-[var(--fp-border)]"
            title={theme === 'dark' ? t.themeToggleLight : t.themeToggleDark}
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-[var(--fp-yellow)]" />
            ) : (
              <Moon className="w-4 h-4 text-[var(--fp-primary)]" />
            )}
          </button>

          <button
            type="button"
            onClick={toggleLanguage}
            className="h-9 px-3 rounded-[12px] text-xs font-medium cursor-pointer transition-colors bg-[var(--fp-surface-subtle)] text-[var(--fp-text-secondary)] hover:text-[var(--fp-text-primary)] border border-[var(--fp-border)]"
            title={lang === 'en' ? 'تغییر زبان به فارسی' : 'Switch to English'}
          >
            {lang === 'en' ? 'فارسی' : 'EN'}
          </button>

          <button
            type="button"
            onClick={() => openCreateModal()}
            className="fp-btn-primary h-9 px-3.5 flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">{t.addTaskBtn}</span>
          </button>
        </div>
      </div>

      {/* Search & Priority Filters (shown on task views) */}
      {viewMode !== 'notes' && (
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
          <div className="relative flex-1 max-w-md">
            <Search className="w-3.5 h-3.5 text-[var(--fp-text-muted)] absolute left-3 rtl:left-auto rtl:right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full pl-9 rtl:pl-8 rtl:pr-9 pr-8 py-2 text-xs rounded-[12px] bg-[var(--fp-surface-subtle)] border border-[var(--fp-border)] focus:bg-[var(--fp-surface)] focus:outline-hidden focus:border-[var(--fp-primary)] transition-colors text-[var(--fp-text-primary)] placeholder:text-[var(--fp-text-muted)]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 rtl:right-auto rtl:left-2.5 top-1/2 -translate-y-1/2 text-[var(--fp-text-muted)] hover:text-[var(--fp-text-primary)] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:pb-0">
            {priorities.map((p) => {
              const active = selectedPriority === p.value;
              return (
                <button
                  type="button"
                  key={p.value}
                  onClick={() => setSelectedPriority(p.value)}
                  className="px-2.5 py-1.5 rounded-[10px] text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer"
                  style={
                    active
                      ? {
                          backgroundColor: 'var(--fp-primary-soft)',
                          color: 'var(--fp-primary)',
                        }
                      : {
                          color: 'var(--fp-text-muted)',
                        }
                  }
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
