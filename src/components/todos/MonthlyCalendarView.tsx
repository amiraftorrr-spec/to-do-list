'use client';

import React, { useState, useMemo } from 'react';
import { useTodo } from '@/context/TodoContext';
import { TaskItem } from './TaskItem';
import { getCalendarMonthData, shiftMonth } from '@/lib/calendar-utils';
import { formatDisplayDate, parseDate, getTodayString } from '@/lib/date-utils';
import { ChevronRight, ChevronLeft, Plus, Calendar as CalendarIcon, Sparkles } from 'lucide-react';
import { triggerHaptic } from '@/lib/haptics';

export function MonthlyCalendarView() {
  const { tasks, todayStr, openCreateModal, lang, t } = useTodo();

  const [activeDate, setActiveDate] = useState(() => new Date());
  const [selectedDateStr, setSelectedDateStr] = useState<string>(todayStr || getTodayString());

  const monthData = useMemo(() => {
    return getCalendarMonthData(activeDate, lang);
  }, [activeDate, lang]);

  // Tasks grouped by dueDate for quick dot indicators
  const tasksByDate = useMemo(() => {
    const map = new Map<string, number>();
    for (const task of tasks) {
      map.set(task.dueDate, (map.get(task.dueDate) || 0) + 1);
    }
    return map;
  }, [tasks]);

  const selectedDayTasks = useMemo(() => {
    return tasks.filter((t) => t.dueDate === selectedDateStr);
  }, [tasks, selectedDateStr]);

  const handlePrevMonth = () => {
    triggerHaptic('light');
    setActiveDate((prev) => shiftMonth(prev, -1, lang));
  };

  const handleNextMonth = () => {
    triggerHaptic('light');
    setActiveDate((prev) => shiftMonth(prev, 1, lang));
  };

  const handleGoToday = () => {
    triggerHaptic('selection');
    const now = new Date();
    setActiveDate(now);
    setSelectedDateStr(todayStr || getTodayString());
  };

  const isRtl = lang === 'fa';

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Calendar Navigation Card */}
      <div className="fp-surface rounded-[20px] p-4 sm:p-5 space-y-4">
        {/* Month Header & Controls */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-[10px] flex items-center justify-center"
              style={{ backgroundColor: 'var(--fp-primary-soft)', color: 'var(--fp-primary)' }}
            >
              <CalendarIcon className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-[var(--fp-text-primary)]">
                {monthData.title}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleGoToday}
              className="px-2.5 py-1 text-xs font-medium rounded-[10px] text-[var(--fp-text-secondary)] hover:bg-[var(--fp-surface-subtle)] transition-colors cursor-pointer border border-[var(--fp-border)]"
            >
              {t.today}
            </button>
            <div className="flex items-center">
              <button
                type="button"
                onClick={isRtl ? handleNextMonth : handlePrevMonth}
                className="p-1.5 rounded-[10px] text-[var(--fp-text-muted)] hover:text-[var(--fp-text-primary)] hover:bg-[var(--fp-surface-subtle)] transition-colors cursor-pointer"
                aria-label="Previous month"
              >
                <ChevronRight className="w-4 h-4 rtl:rotate-180" />
              </button>
              <button
                type="button"
                onClick={isRtl ? handlePrevMonth : handleNextMonth}
                className="p-1.5 rounded-[10px] text-[var(--fp-text-muted)] hover:text-[var(--fp-text-primary)] hover:bg-[var(--fp-surface-subtle)] transition-colors cursor-pointer"
                aria-label="Next month"
              >
                <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
              </button>
            </div>
          </div>
        </div>

        {/* Days of Week Header */}
        <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-[var(--fp-text-muted)] pb-1 border-b border-[var(--fp-divider)]">
          {monthData.weekdays.map((w, idx) => (
            <div key={idx} className="py-1">
              {w}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
          {/* Empty Offset cells */}
          {Array.from({ length: monthData.startOffset }).map((_, idx) => (
            <div key={`empty-${idx}`} className="h-10 sm:h-12" />
          ))}

          {/* Days */}
          {monthData.days.map((day) => {
            const isToday = day.dateStr === todayStr;
            const isSelected = day.dateStr === selectedDateStr;
            const taskCount = tasksByDate.get(day.dateStr) || 0;

            return (
              <button
                type="button"
                key={day.dateStr}
                onClick={() => {
                  triggerHaptic('selection');
                  setSelectedDateStr(day.dateStr);
                }}
                className="group relative h-10 sm:h-12 rounded-[12px] flex flex-col items-center justify-center text-xs font-medium transition-all cursor-pointer hover:bg-[var(--fp-surface-subtle)]"
                style={
                  isSelected
                    ? {
                        backgroundColor: 'var(--fp-primary)',
                        color: 'var(--fp-primary-fg)',
                        fontWeight: 700,
                      }
                    : isToday
                    ? {
                        backgroundColor: 'var(--fp-primary-soft)',
                        color: 'var(--fp-primary)',
                        fontWeight: 700,
                      }
                    : {
                        color: 'var(--fp-text-secondary)',
                      }
                }
              >
                <span>{day.dayNumber}</span>

                {taskCount > 0 && (
                  <span
                    className="w-1.5 h-1.5 rounded-full mt-0.5"
                    style={{
                      backgroundColor: isSelected ? 'var(--fp-primary-fg)' : 'var(--fp-peach)',
                    }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Agenda Section */}
      <div className="fp-surface rounded-[20px] p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between pb-2.5 border-b border-[var(--fp-divider)]">
          <div>
            <h4 className="text-xs font-bold text-[var(--fp-text-primary)]">
              {formatDisplayDate(selectedDateStr, lang)}
            </h4>
            <p className="text-[11px] text-[var(--fp-text-muted)] font-mono mt-0.5">
              {t.taskCountLabel(selectedDayTasks.length)}
            </p>
          </div>

          <button
            type="button"
            onClick={() => openCreateModal(selectedDateStr)}
            className="fp-btn-primary flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t.planForThisDay}</span>
          </button>
        </div>

        {/* Tasks list */}
        {selectedDayTasks.length === 0 ? (
          <div className="py-8 text-center border border-dashed border-[var(--fp-border)] rounded-[14px] space-y-2">
            <p className="text-xs text-[var(--fp-text-muted)]">
              {t.noTasksOnSelectedDay}
            </p>
            <button
              type="button"
              onClick={() => openCreateModal(selectedDateStr)}
              className="text-xs font-semibold hover:underline cursor-pointer"
              style={{ color: 'var(--fp-primary)' }}
            >
              + {t.planForThisDay}
            </button>
          </div>
        ) : (
          <div className="rounded-[16px] border border-[var(--fp-divider)] divide-y divide-[var(--fp-divider)] overflow-hidden">
            {selectedDayTasks.map((task) => (
              <TaskItem key={task.id} task={task} grouped />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
