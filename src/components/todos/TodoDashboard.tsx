'use client';

import React, { useState, useEffect } from 'react';
import { useTodo } from '@/context/TodoContext';
import { Sidebar } from '@/components/layout/Sidebar';
import { AppHeader } from '@/components/layout/AppHeader';
import { MobileBottomNav } from '@/components/layout/MobileBottomNav';
import { TaskItem } from '@/components/todos/TaskItem';
import { DailyPlanner } from '@/components/todos/DailyPlanner';
import { SamsungNotesView } from '@/components/notes/SamsungNotesView';
import { TaskFormModal } from '@/components/todos/TaskFormModal';
import { SaturdayReviewModal } from '@/components/review/SaturdayReviewModal';
import { BackupModal } from '@/components/backup/BackupModal';
import { OnboardingTutorialModal } from '@/components/tutorial/OnboardingTutorialModal';
import { PwaInstallPromptModal } from '@/components/pwa/PwaInstallPromptModal';
import { ReleaseNotesModal } from '@/components/release/ReleaseNotesModal';
import { QuickAddBar } from '@/components/todos/QuickAddBar';
import { getTodayString, isOverdue } from '@/lib/date-utils';
import { CURRENT_APP_VERSION } from '@/constants/version';
import {
  Sun,
  CalendarDays,
  Layers,
  CheckCircle2,
  Plus,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  X,
  StickyNote,
  Bell,
  ListTodo,
} from 'lucide-react';
import {
  ProgressIndicator,
  SectionHeader,
  EmptyState,
} from '@/components/ui/DesignSystem';

export function TodoDashboard() {
  const {
    todayStr,
    tasks,
    notes,
    viewMode,
    setViewMode,
    selectedCategory,
    selectedPriority,
    searchQuery,
    openCreateModal,
    isSaturdayToday,
    setIsSaturdayReviewModalOpen,
    isReleaseNotesOpen,
    closeReleaseNotes,
    availableUpdateVersion,
    isNative,
    t,
    lang,
  } = useTodo();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showCompleted, setShowCompleted] = useState(false);
  const [isQuickMenuOpen, setIsQuickMenuOpen] = useState(false);

  // Keyboard shortcut listener for 'N' to add task
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        (e.key === 'n' || e.key === 'N') &&
        !['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)
      ) {
        e.preventDefault();
        openCreateModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [openCreateModal]);

  // Handle quick-create action from widget or URL parameter
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('action') === 'create') {
        setTimeout(() => {
          openCreateModal();
        }, 300);
      }
    }
  }, [openCreateModal]);

  // Filter tasks based on search, space/category, priority
  const filterTask = (t: (typeof tasks)[0]) => {
    if (selectedCategory !== 'All' && t.category !== selectedCategory) return false;
    if (selectedPriority !== 'All' && t.priority !== selectedPriority) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchTitle = t.title.toLowerCase().includes(q);
      const matchDesc = t.description?.toLowerCase().includes(q);
      if (!matchTitle && !matchDesc) return false;
    }
    return true;
  };

  const filteredTasks = tasks.filter(filterTask);

  // Grouped tasks for "Today" view
  const overdueTasks = filteredTasks.filter((t) => isOverdue(t.dueDate, t.completed));
  const todayTasks = filteredTasks.filter((t) => t.dueDate === todayStr && !t.completed);
  const todayCompleted = filteredTasks.filter(
    (t) => t.completed && (t.dueDate === todayStr || t.completedAt?.startsWith(todayStr))
  );

  const totalTodayGoal = todayTasks.length + todayCompleted.length;
  const progressPercent = totalTodayGoal > 0 ? Math.round((todayCompleted.length / totalTodayGoal) * 100) : 0;
  const upcomingReminders = tasks
    .filter((item) => !item.completed && Boolean(item.dueTime) && item.dueDate >= todayStr)
    .sort((a, b) => `${a.dueDate} ${a.dueTime}`.localeCompare(`${b.dueDate} ${b.dueTime}`))
    .slice(0, 3);
  const recentNotes = [...notes]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 2);

  const isRtl = lang === 'fa';

  return (
    <div className="relative flex h-screen h-[100dvh] overflow-hidden bg-[var(--fp-bg)] text-[var(--fp-text-primary)] transition-colors">
      {/* Desktop Sidebar */}
      <div className="hidden md:flex h-full">
        <Sidebar />
      </div>

      {/* Mobile Push-Over Drawer (Always mounted for smooth open & close) */}
      <aside
        aria-hidden={!isMobileMenuOpen}
        className="md:hidden fixed inset-y-0 start-0 z-40 w-[280px] bg-[var(--fp-surface)] border-e border-[var(--fp-border)] flex flex-col"
        style={{
          paddingTop: 'max(env(safe-area-inset-top, 0px), 0.5rem)',
          paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 1rem)',
          transform: isMobileMenuOpen
            ? 'translateX(0)'
            : isRtl
            ? 'translateX(100%)'
            : 'translateX(-100%)',
          visibility: isMobileMenuOpen ? 'visible' : 'hidden',
          transition:
            'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), visibility 420ms',
          boxShadow: isMobileMenuOpen ? 'var(--fp-shadow-sheet)' : 'none',
        }}
      >
        <div className="px-4 py-2.5 border-b border-[var(--fp-divider)] flex items-center justify-between">
          <span className="text-xs font-semibold text-[var(--fp-text-muted)]">
            {t.appName}
          </span>
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(false)}
            className="p-1.5 rounded-[10px] text-[var(--fp-text-muted)] hover:text-[var(--fp-text-primary)] hover:bg-[var(--fp-surface-subtle)] transition-colors cursor-pointer"
            aria-label="Close menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">
          <Sidebar onClose={() => setIsMobileMenuOpen(false)} />
        </div>
      </aside>

      {/* Main Content Area (Pushes over smoothly when drawer opens on mobile) */}
      <div
        className={`relative flex-1 flex flex-col min-w-0 h-full overflow-hidden bg-[var(--fp-bg)] ${
          isMobileMenuOpen ? 'rounded-[24px] md:rounded-none' : ''
        }`}
        style={{
          transform: isMobileMenuOpen
            ? isRtl
              ? 'translateX(-280px) scale(0.94)'
              : 'translateX(280px) scale(0.94)'
            : 'translateX(0) scale(1)',
          transition:
            'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), border-radius 420ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {/* Subtle click-to-close overlay on pushed-over content */}
        {isMobileMenuOpen && (
          <div
            onClick={() => setIsMobileMenuOpen(false)}
            className="md:hidden fixed inset-0 z-30 bg-black/25 backdrop-blur-[1px] cursor-pointer"
            aria-label="Close menu overlay"
          />
        )}

        {/* Header */}
        <AppHeader onOpenMobileMenu={() => setIsMobileMenuOpen(true)} />

        {/* Scrollable View Content with Bottom Safe Area for Mobile */}
        <main
          className="flex-1 overflow-y-auto px-5 py-5 md:px-8 md:py-7 space-y-6"
          style={{
            paddingBottom: 'calc(max(env(safe-area-inset-bottom, 0px), 20px) + 5.5rem)',
          }}
        >
          {/* VIEW: TODAY / HOME */}
          {viewMode === 'today' && (
            <div className="max-w-3xl mx-auto space-y-5 fp-fade-in">
              {/* Quick Add Bar */}
              <QuickAddBar />

              {/* Today's Progress */}
              <ProgressIndicator
                percent={progressPercent}
                label={t.todayMomentum}
                summary={t.tasksDoneSummary(todayCompleted.length, totalTodayGoal)}
              />

              {/* Overdue Section */}
              {overdueTasks.length > 0 && (
                <div className="space-y-2.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--fp-error)' }}>
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>{t.overdueTasks(overdueTasks.length)}</span>
                  </div>
                  <div className="fp-surface rounded-[20px] divide-y divide-[var(--fp-divider)] overflow-hidden">
                    {overdueTasks.map((task) => (
                      <TaskItem key={task.id} task={task} grouped />
                    ))}
                  </div>
                </div>
              )}

              {/* Today's Active Tasks */}
              <div className="space-y-2.5">
                <SectionHeader
                  title={t.focusForToday(todayTasks.length)}
                  action={
                    <button
                      type="button"
                      onClick={() => openCreateModal(todayStr)}
                      className="flex items-center gap-1 text-xs font-semibold cursor-pointer"
                      style={{ color: 'var(--fp-primary)' }}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{t.addTaskBtn}</span>
                    </button>
                  }
                />

                {todayTasks.length === 0 ? (
                  <EmptyState
                    icon={<CheckCircle2 className="w-5 h-5" />}
                    tone={todayCompleted.length > 0 ? 'mint' : 'primary'}
                    title={todayCompleted.length > 0 ? t.allClearToday : t.nothingScheduledToday}
                    subtitle={todayCompleted.length > 0 ? t.allClearSubtitle : t.nothingScheduledSubtitle}
                    action={
                      <button
                        type="button"
                        onClick={() => openCreateModal(todayStr)}
                        className="fp-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{t.addFirstTask}</span>
                      </button>
                    }
                  />
                ) : (
                  <div className="fp-surface rounded-[20px] divide-y divide-[var(--fp-divider)] overflow-hidden">
                    {todayTasks.map((task) => (
                      <TaskItem key={task.id} task={task} grouped />
                    ))}
                  </div>
                )}
              </div>

              {/* Quick Access Strip: Upcoming Reminders & Recent Notes */}
              {(upcomingReminders.length > 0 || recentNotes.length > 0) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {upcomingReminders.length > 0 && (
                    <div className="fp-surface rounded-[16px] p-3.5 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--fp-text-primary)]">
                          <span
                            className="w-5 h-5 rounded-[8px] flex items-center justify-center"
                            style={{ backgroundColor: 'var(--fp-peach)', color: 'var(--fp-peach-fg)' }}
                          >
                            <Bell className="w-3 h-3" />
                          </span>
                          <span>{lang === 'fa' ? 'یادآورهای پیش‌رو' : 'Upcoming Reminders'}</span>
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        {upcomingReminders.map((rem) => (
                          <div key={rem.id} className="flex items-center justify-between gap-2 text-xs">
                            <span className="text-[var(--fp-text-secondary)] truncate">{rem.title}</span>
                            <span
                              className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded-[6px] shrink-0"
                              style={{ backgroundColor: 'var(--fp-peach)', color: 'var(--fp-peach-fg)' }}
                            >
                              {rem.dueTime}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {recentNotes.length > 0 && (
                    <div
                      onClick={() => setViewMode('notes')}
                      className="fp-surface rounded-[16px] p-3.5 space-y-2 cursor-pointer hover:border-[var(--fp-primary)] transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--fp-text-primary)]">
                          <span
                            className="w-5 h-5 rounded-[8px] flex items-center justify-center"
                            style={{ backgroundColor: 'var(--fp-pink)', color: 'var(--fp-pink-fg)' }}
                          >
                            <StickyNote className="w-3 h-3" />
                          </span>
                          <span>{t.notes}</span>
                        </span>
                        <span className="text-[10px] font-medium" style={{ color: 'var(--fp-primary)' }}>
                          {lang === 'fa' ? 'مشاهده همه' : 'View all'}
                        </span>
                      </div>
                      <div className="space-y-1">
                        {recentNotes.map((n) => (
                          <p key={n.id} className="text-xs text-[var(--fp-text-secondary)] truncate">
                            • {n.title || (lang === 'fa' ? 'یادداشت بدون عنوان' : 'Untitled')}
                          </p>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Completed Today Dropdown */}
              {todayCompleted.length > 0 && (
                <div className="pt-2 space-y-2">
                  <button
                    type="button"
                    onClick={() => setShowCompleted(!showCompleted)}
                    className="flex items-center gap-1.5 text-xs font-medium text-[var(--fp-text-muted)] hover:text-[var(--fp-text-primary)] cursor-pointer"
                  >
                    {showCompleted ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    <span>{t.completedTodayCount(todayCompleted.length)}</span>
                  </button>

                  {showCompleted && (
                    <div className="fp-surface rounded-[20px] divide-y divide-[var(--fp-divider)] overflow-hidden fp-fade-in">
                      {todayCompleted.map((task) => (
                        <TaskItem key={task.id} task={task} grouped />
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* VIEW: UPCOMING / CALENDAR */}
          {viewMode === 'upcoming' && <DailyPlanner />}

          {/* VIEW: NOTES */}
          {viewMode === 'notes' && <SamsungNotesView />}

          {/* VIEW: ALL TASKS */}
          {viewMode === 'all' && (
            <div className="max-w-3xl mx-auto space-y-4 fp-fade-in">
              <SectionHeader
                title={t.showingTaskCount(filteredTasks.length)}
                action={
                  <button
                    type="button"
                    onClick={() => openCreateModal()}
                    className="flex items-center gap-1 text-xs font-semibold cursor-pointer"
                    style={{ color: 'var(--fp-primary)' }}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{t.newTask}</span>
                  </button>
                }
              />

              {filteredTasks.length === 0 ? (
                <EmptyState
                  icon={<ListTodo className="w-5 h-5" />}
                  title={t.noTasksMatchingFilters}
                  subtitle={t.nothingScheduledSubtitle}
                />
              ) : (
                <div className="fp-surface rounded-[20px] divide-y divide-[var(--fp-divider)] overflow-hidden">
                  {filteredTasks.map((task) => (
                    <TaskItem key={task.id} task={task} grouped />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* VIEW: COMPLETED LOG */}
          {viewMode === 'completed' && (
            <div className="max-w-3xl mx-auto space-y-4 fp-fade-in">
              <SectionHeader
                title={t.archivedAccomplishments(tasks.filter((item) => item.completed).length)}
              />

              {tasks.filter((item) => item.completed).length === 0 ? (
                <EmptyState
                  icon={<CheckCircle2 className="w-5 h-5" />}
                  tone="mint"
                  title={t.noCompletedTasksYet}
                  subtitle={t.allClearSubtitle}
                />
              ) : (
                <div className="fp-surface rounded-[20px] divide-y divide-[var(--fp-divider)] overflow-hidden">
                  {tasks
                    .filter((item) => item.completed)
                    .map((task) => (
                      <TaskItem key={task.id} task={task} grouped />
                    ))}
                </div>
              )}
            </div>
          )}

          {/* Version tag */}
          <div className="pt-8 pb-4 text-center">
            <span className="text-[10px] font-mono text-[var(--fp-text-muted)]">
              tedlist v{CURRENT_APP_VERSION}
            </span>
          </div>
        </main>

        {/* Central Quick Add Action Menu (Mobile) */}
        {isQuickMenuOpen && (
          <div
            className="fixed inset-0 z-40 md:hidden bg-black/40 flex items-end justify-center p-5 pb-24"
            onClick={() => setIsQuickMenuOpen(false)}
          >
            <div
              className="fp-sheet w-full max-w-sm rounded-[24px] p-3 space-y-1.5"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => {
                  setIsQuickMenuOpen(false);
                  openCreateModal(todayStr);
                }}
                className="w-full flex items-center gap-3 px-3.5 py-3 rounded-[16px] hover:bg-[var(--fp-surface-subtle)] transition-colors cursor-pointer text-start"
              >
                <span
                  className="w-9 h-9 rounded-[12px] flex items-center justify-center shrink-0"
                  style={{ backgroundColor: 'var(--fp-primary-soft)', color: 'var(--fp-primary)' }}
                >
                  <ListTodo className="w-4 h-4" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-[var(--fp-text-primary)]">
                    {lang === 'fa' ? 'ایجاد کار جدید' : 'Create Task'}
                  </p>
                  <p className="text-[11px] text-[var(--fp-text-muted)]">
                    {lang === 'fa' ? 'ثبت کار یا هدف روزانه' : 'Add a daily task or goal'}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsQuickMenuOpen(false);
                  setViewMode('notes');
                }}
                className="w-full flex items-center gap-3 px-3.5 py-3 rounded-[16px] hover:bg-[var(--fp-surface-subtle)] transition-colors cursor-pointer text-start"
              >
                <span
                  className="w-9 h-9 rounded-[12px] flex items-center justify-center shrink-0"
                  style={{ backgroundColor: 'var(--fp-pink)', color: 'var(--fp-pink-fg)' }}
                >
                  <StickyNote className="w-4 h-4" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-[var(--fp-text-primary)]">
                    {lang === 'fa' ? 'ایجاد یادداشت' : 'Create Note'}
                  </p>
                  <p className="text-[11px] text-[var(--fp-text-muted)]">
                    {lang === 'fa' ? 'نوشتن یادداشت در دفترچه' : 'Write a quick note'}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsQuickMenuOpen(false);
                  openCreateModal(todayStr);
                }}
                className="w-full flex items-center gap-3 px-3.5 py-3 rounded-[16px] hover:bg-[var(--fp-surface-subtle)] transition-colors cursor-pointer text-start"
              >
                <span
                  className="w-9 h-9 rounded-[12px] flex items-center justify-center shrink-0"
                  style={{ backgroundColor: 'var(--fp-peach)', color: 'var(--fp-peach-fg)' }}
                >
                  <Bell className="w-4 h-4" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-[var(--fp-text-primary)]">
                    {lang === 'fa' ? 'تنظیم یادآور ساعتی' : 'Create Reminder'}
                  </p>
                  <p className="text-[11px] text-[var(--fp-text-muted)]">
                    {lang === 'fa' ? 'یادآور زمان‌دار با اعلان' : 'Schedule a timed notification'}
                  </p>
                </div>
              </button>
            </div>
          </div>
        )}

        {/* Floating Glassmorphic Island Mobile Navigation Bar */}
        <MobileBottomNav
          viewMode={viewMode}
          setViewMode={setViewMode}
          isQuickMenuOpen={isQuickMenuOpen}
          onToggleQuickMenu={() => setIsQuickMenuOpen((prev) => !prev)}
          isPushed={isMobileMenuOpen}
          isRtl={isRtl}
          labels={{
            today: t.navToday,
            tasks: t.navAll,
            notes: t.navNotes,
            calendar: t.navPlanner,
            newTask: t.newTask,
          }}
        />
      </div>

      {/* Global Modals */}
      <TaskFormModal />
      <SaturdayReviewModal />
      <BackupModal />
      <OnboardingTutorialModal />
      <PwaInstallPromptModal />
      <ReleaseNotesModal
        isOpen={isReleaseNotesOpen}
        onClose={closeReleaseNotes}
        version={availableUpdateVersion || CURRENT_APP_VERSION}
      />
    </div>
  );
}
