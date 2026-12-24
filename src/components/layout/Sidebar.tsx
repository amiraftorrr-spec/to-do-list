'use client';

import React from 'react';
import { useTodo } from '@/context/TodoContext';
import { Category, ViewMode } from '@/types/todo';
import { CURRENT_APP_VERSION } from '@/constants/version';
import {
  Sun,
  CalendarDays,
  Layers,
  CheckCircle2,
  FolderDot,
  Plus,
  HelpCircle,
  StickyNote,
  Database,
  Award,
} from 'lucide-react';

export function Sidebar({ onClose }: { onClose?: () => void }) {
  const {
    todayStr,
    tasks,
    notes,
    viewMode,
    setViewMode,
    selectedCategory,
    setSelectedCategory,
    openCreateModal,
    openTutorial,
    openReleaseNotes,
    setIsBackupModalOpen,
    setIsSaturdayReviewModalOpen,
    t,
  } = useTodo();

  const todayTasksCount = todayStr
    ? tasks.filter((item) => item.dueDate === todayStr && !item.completed).length
    : 0;
  const upcomingTasksCount = todayStr
    ? tasks.filter((item) => item.dueDate > todayStr && !item.completed).length
    : 0;
  const completedCount = tasks.filter((item) => item.completed).length;

  const categories: { key: Category; label: string }[] = [
    { key: 'General', label: t.catGeneral },
    { key: 'Personal', label: t.catPersonal },
    { key: 'Work', label: t.catWork },
    { key: 'Habits', label: t.catHabits },
    { key: 'Learning', label: t.catLearning },
    { key: 'Health', label: t.catHealth },
  ];

  const navItems: {
    id: ViewMode;
    label: string;
    icon: React.ReactNode;
    count?: number;
  }[] = [
    {
      id: 'today',
      label: t.today,
      icon: <Sun className="w-4 h-4" style={{ color: 'var(--fp-warning)' }} />,
      count: todayTasksCount,
    },
    {
      id: 'upcoming',
      label: t.planner,
      icon: <CalendarDays className="w-4 h-4" style={{ color: 'var(--fp-primary)' }} />,
      count: upcomingTasksCount,
    },
    {
      id: 'notes',
      label: t.notes,
      icon: <StickyNote className="w-4 h-4" style={{ color: 'var(--fp-pink)' }} />,
      count: notes.length,
    },
    {
      id: 'all',
      label: t.allTasks,
      icon: <Layers className="w-4 h-4" style={{ color: 'var(--fp-text-muted)' }} />,
      count: tasks.length,
    },
    {
      id: 'completed',
      label: t.completedLog,
      icon: <CheckCircle2 className="w-4 h-4" style={{ color: 'var(--fp-success)' }} />,
      count: completedCount,
    },
  ];

  return (
    <aside className="w-full md:w-64 border-e border-[var(--fp-border)] bg-[var(--fp-surface)] flex flex-col justify-between shrink-0 transition-colors">
      <div className="p-4 space-y-5">
        {/* Brand Header */}
        <div className="flex items-center gap-2.5 px-1.5 pt-1">
          <div className="w-9 h-9 rounded-[12px] overflow-hidden shrink-0 border border-[var(--fp-border)]">
            <img
              src="/icon-192.png"
              alt="tedlist"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <h1 className="font-bold text-sm tracking-tight text-[var(--fp-text-primary)] truncate">
              {t.appName}
            </h1>
            <p className="text-[11px] text-[var(--fp-text-muted)] truncate">
              {t.appSubtitle}
            </p>
          </div>
        </div>

        {/* Quick Add Button */}
        <button
          type="button"
          onClick={() => {
            openCreateModal();
            onClose?.();
          }}
          className="fp-btn-primary w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-semibold cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            <span>{t.newTask}</span>
          </span>
          <span className="text-[10px] opacity-75 font-mono px-1.5 py-0.5 rounded bg-black/10">
            {t.quickAddKey}
          </span>
        </button>

        {/* Primary Navigation */}
        <nav className="space-y-1">
          <p className="px-2 text-[10px] font-semibold text-[var(--fp-text-muted)] uppercase tracking-wider mb-1.5">
            {t.rhythm}
          </p>

          {navItems.map((item) => {
            const active = viewMode === item.id;
            return (
              <button
                type="button"
                key={item.id}
                onClick={() => {
                  setViewMode(item.id);
                  onClose?.();
                }}
                className="w-full flex items-center justify-between px-2.5 py-2 rounded-[12px] text-xs transition-colors cursor-pointer"
                style={
                  active
                    ? {
                        backgroundColor: 'var(--fp-selected)',
                        color: 'var(--fp-primary)',
                        fontWeight: 600,
                      }
                    : {
                        color: 'var(--fp-text-secondary)',
                      }
                }
              >
                <span className="flex items-center gap-2.5">
                  {item.icon}
                  <span>{item.label}</span>
                </span>
                {typeof item.count === 'number' && item.count > 0 && (
                  <span className="text-[11px] font-mono text-[var(--fp-text-muted)]">
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Categories / Spaces */}
        <div className="space-y-1">
          <div className="flex items-center justify-between px-2">
            <p className="text-[10px] font-semibold text-[var(--fp-text-muted)] uppercase tracking-wider">
              {t.spaces}
            </p>
            {selectedCategory !== 'All' && (
              <button
                type="button"
                onClick={() => setSelectedCategory('All')}
                className="text-[10px] text-[var(--fp-primary)] hover:underline cursor-pointer"
              >
                {t.allFilter}
              </button>
            )}
          </div>

          <div className="space-y-0.5">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                onClose?.();
              }}
              className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-[10px] text-xs cursor-pointer transition-colors"
              style={
                selectedCategory === 'All'
                  ? {
                      backgroundColor: 'var(--fp-selected)',
                      color: 'var(--fp-primary)',
                      fontWeight: 600,
                    }
                  : {
                      color: 'var(--fp-text-secondary)',
                    }
              }
            >
              <FolderDot className="w-3.5 h-3.5" />
              <span>{t.allSpaces}</span>
            </button>

            {categories.map((cat) => {
              const count = tasks.filter((item) => item.category === cat.key && !item.completed).length;
              const isSelected = selectedCategory === cat.key;
              return (
                <button
                  type="button"
                  key={cat.key}
                  onClick={() => {
                    setSelectedCategory(cat.key);
                    onClose?.();
                  }}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-[10px] text-xs cursor-pointer transition-colors"
                  style={
                    isSelected
                      ? {
                          backgroundColor: 'var(--fp-pink)',
                          color: 'var(--fp-pink-fg)',
                          fontWeight: 600,
                        }
                      : {
                          color: 'var(--fp-text-secondary)',
                        }
                  }
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{
                        backgroundColor: isSelected ? 'var(--fp-pink-fg)' : 'var(--fp-border)',
                      }}
                    />
                    <span>{cat.label}</span>
                  </span>
                  {count > 0 && (
                    <span className="text-[10px] font-mono opacity-75">{count}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div
        className="p-3 border-t border-[var(--fp-divider)] space-y-1"
        style={{
          paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 1rem)',
        }}
      >
        <button
          type="button"
          onClick={() => {
            setIsSaturdayReviewModalOpen(true);
            onClose?.();
          }}
          className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-[10px] text-xs text-[var(--fp-text-secondary)] hover:bg-[var(--fp-surface-subtle)] transition-colors cursor-pointer"
        >
          <Award className="w-3.5 h-3.5" style={{ color: 'var(--fp-peach-fg)' }} />
          <span>{t.saturdayReview}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setIsBackupModalOpen(true);
            onClose?.();
          }}
          className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-[10px] text-xs text-[var(--fp-text-secondary)] hover:bg-[var(--fp-surface-subtle)] transition-colors cursor-pointer"
        >
          <Database className="w-3.5 h-3.5 text-[var(--fp-text-muted)]" />
          <span>{t.localBackup}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            openTutorial();
            onClose?.();
          }}
          className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-[10px] text-xs text-[var(--fp-text-secondary)] hover:bg-[var(--fp-surface-subtle)] transition-colors cursor-pointer"
        >
          <HelpCircle className="w-3.5 h-3.5 text-[var(--fp-text-muted)]" />
          <span>{t.tutorialTitle}</span>
        </button>

        <div className="px-2 pt-2 flex flex-col gap-1 text-[10px] text-[var(--fp-text-muted)]">
          <div className="flex items-center justify-between gap-2">
            <p className="leading-tight">{t.localPrivacyNote}</p>
            <button
              type="button"
              onClick={() => {
                openReleaseNotes();
                onClose?.();
              }}
              className="font-mono font-semibold shrink-0 hover:text-[var(--fp-primary)] transition-colors cursor-pointer"
            >
              v{CURRENT_APP_VERSION}
            </button>
          </div>
          <div className="flex justify-end text-[10px] font-mono">
            <span>made by aftor</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
