'use client';

import React from 'react';
import { useTodo } from '@/context/TodoContext';
import { TaskItem } from './TaskItem';
import { MonthlyCalendarView } from './MonthlyCalendarView';
import { CalendarDays, Plus } from 'lucide-react';

export function DailyPlanner() {
  const {
    tomorrowStr,
    tasks,
    openCreateModal,
    selectedCategory,
    selectedPriority,
    searchQuery,
    t,
  } = useTodo();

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

  const tomorrowTasks = tasks.filter((t) => t.dueDate === tomorrowStr).filter(filterTask);

  return (
    <div className="space-y-6 max-w-4xl mx-auto fp-fade-in">
      {/* Hero Planner Surface: Tomorrow Intention */}
      <div className="fp-surface rounded-[20px] p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold mb-1.5" style={{ color: 'var(--fp-primary)' }}>
              <CalendarDays className="w-3.5 h-3.5" />
              <span>{t.tomorrowBlueprint}</span>
            </div>
            <h3 className="text-lg font-bold text-[var(--fp-text-primary)]">
              {t.tomorrowHeadline}
            </h3>
            <p className="text-xs text-[var(--fp-text-muted)] mt-1 max-w-xl">
              {t.tomorrowDesc}
            </p>
          </div>

          <button
            type="button"
            onClick={() => openCreateModal(tomorrowStr)}
            className="fp-btn-primary self-start sm:self-center shrink-0 flex items-center gap-2 px-4 py-2 text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t.planForTomorrowBtn}</span>
          </button>
        </div>

        {/* Tomorrow Tasks Preview */}
        <div className="mt-5">
          {tomorrowTasks.length === 0 ? (
            <div className="py-5 text-center border border-dashed border-[var(--fp-border)] rounded-[16px]">
              <p className="text-xs text-[var(--fp-text-muted)]">
                {t.noTasksTomorrow}
              </p>
            </div>
          ) : (
            <div className="rounded-[16px] border border-[var(--fp-divider)] divide-y divide-[var(--fp-divider)] overflow-hidden">
              {tomorrowTasks.map((task) => (
                <TaskItem key={task.id} task={task} grouped />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Monthly Interactive Calendar */}
      <MonthlyCalendarView />
    </div>
  );
}
