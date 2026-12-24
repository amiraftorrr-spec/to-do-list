'use client';

import React, { useState, useEffect } from 'react';
import { useTodo } from '@/context/TodoContext';
import { Priority, Category, Recurrence } from '@/types/todo';
import { getTodayString, getTomorrowString, addDays, getNextSaturday, parseDate, getLocalDateString, formatFullDate } from '@/lib/date-utils';
import { X, Calendar, Clock, Plus, Trash2, Repeat, Bell } from 'lucide-react';
import { WheelTimePicker } from '@/components/ui/WheelTimePicker';

export function TaskFormModal() {
  const {
    isTaskModalOpen,
    closeTaskModal,
    editingTask,
    modalDefaultDate,
    addTask,
    editTask,
    todayStr,
    tomorrowStr,
    lang,
    t,
  } = useTodo();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('');
  const [isTimePickerOpen, setIsTimePickerOpen] = useState(false);
  const [priority, setPriority] = useState<Priority>('medium');
  const [category, setCategory] = useState<Category>('General');
  const [recurrence, setRecurrence] = useState<Recurrence>('none');
  const [subtasks, setSubtasks] = useState<{ title: string }[]>([]);
  const [newSubtask, setNewSubtask] = useState('');

  const nextSatStr = todayStr ? getLocalDateString(getNextSaturday(parseDate(todayStr))) : '';

  useEffect(() => {
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description || '');
      setDueDate(editingTask.dueDate);
      setDueTime(editingTask.dueTime || '');
      setIsTimePickerOpen(false);
      setPriority(editingTask.priority);
      setCategory(editingTask.category);
      setRecurrence(editingTask.recurrence || 'none');
      setSubtasks(editingTask.subtasks.map((s) => ({ title: s.title })));
    } else {
      setTitle('');
      setDescription('');
      setDueDate(modalDefaultDate || todayStr || '');
      setDueTime('');
      setIsTimePickerOpen(false);
      setPriority('medium');
      setCategory('General');
      setRecurrence('none');
      setSubtasks([]);
      setNewSubtask('');
    }
  }, [editingTask, modalDefaultDate, todayStr, isTaskModalOpen]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isTaskModalOpen) {
        closeTaskModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isTaskModalOpen, closeTaskModal]);

  if (!isTaskModalOpen) return null;

  const handleAddSubtask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubtask.trim()) return;
    setSubtasks([...subtasks, { title: newSubtask.trim() }]);
    setNewSubtask('');
  };

  const handleRemoveSubtask = (index: number) => {
    setSubtasks(subtasks.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (editingTask) {
      editTask(editingTask.id, {
        title: title.trim(),
        description: description.trim() || undefined,
        dueDate,
        dueTime: dueTime || undefined,
        priority,
        category,
        recurrence,
        subtasks: subtasks.map((s, idx) => {
          const existing = editingTask.subtasks[idx];
          return {
            id: existing ? existing.id : `sub_${Date.now()}_${idx}`,
            title: s.title.trim(),
            completed: existing ? existing.completed : false,
          };
        }),
      });
    } else {
      addTask({
        title: title.trim(),
        description: description.trim() || undefined,
        dueDate,
        dueTime: dueTime || undefined,
        priority,
        category,
        recurrence,
        subtasks,
      });
    }

    closeTaskModal();
  };

  const categories: { key: Category; label: string }[] = [
    { key: 'General', label: t.catGeneral },
    { key: 'Personal', label: t.catPersonal },
    { key: 'Work', label: t.catWork },
    { key: 'Habits', label: t.catHabits },
    { key: 'Learning', label: t.catLearning },
    { key: 'Health', label: t.catHealth },
  ];

  const priorities: { value: Priority; label: string; desc: string }[] = [
    { value: 'urgent', label: t.priorityUrgent, desc: t.priorityUrgentDesc },
    { value: 'high', label: t.priorityHigh, desc: t.priorityHighDesc },
    { value: 'medium', label: t.priorityMedium, desc: t.priorityMediumDesc },
    { value: 'low', label: t.priorityLow, desc: t.priorityLowDesc },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/45"
      onClick={closeTaskModal}
    >
      <div
        className="fp-sheet w-full sm:max-w-lg rounded-t-[24px] sm:rounded-[24px] overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--fp-divider)]">
          <h2 className="text-sm font-bold text-[var(--fp-text-primary)]">
            {editingTask ? t.editTaskTitle : t.newTaskTitle}
          </h2>
          <button
            type="button"
            onClick={closeTaskModal}
            className="p-1.5 rounded-[10px] text-[var(--fp-text-muted)] hover:text-[var(--fp-text-primary)] hover:bg-[var(--fp-surface-subtle)] cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto">
          {/* Title Input */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
              {t.titleLabel}
            </label>
            <input
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t.titlePlaceholder}
              className="w-full text-sm font-medium px-3 py-2 rounded-lg bg-slate-100/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:bg-white dark:focus:bg-slate-950 focus:outline-hidden focus:border-indigo-500 dark:focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
            />
          </div>

          {/* Description / Notes */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
              {t.notesLabel}
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t.notesPlaceholder}
              className="w-full text-xs px-3 py-2 rounded-lg bg-slate-100/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:bg-white dark:focus:bg-slate-950 focus:outline-hidden focus:border-indigo-500 dark:focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 text-slate-800 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500 resize-none"
            />
          </div>

          {/* Date & Time Scheduling */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
              {t.whenLabel}
            </label>

            {/* Quick date suggestion chips */}
            <div className="flex flex-wrap gap-1.5 mb-2.5">
              <button
                type="button"
                onClick={() => setDueDate(todayStr)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                  dueDate === todayStr
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {t.today}
              </button>
              <button
                type="button"
                onClick={() => setDueDate(tomorrowStr)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                  dueDate === tomorrowStr
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {t.moveTomorrow}
              </button>
              <button
                type="button"
                onClick={() => setDueDate(addDays(todayStr, 2))}
                className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                  dueDate === addDays(todayStr, 2)
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {t.in2Days}
              </button>
              <button
                type="button"
                onClick={() => setDueDate(nextSatStr)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                  dueDate === nextSatStr
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {t.saturday}
              </button>
            </div>

            {/* Custom Date & Time Inputs */}
            <div className="grid grid-cols-2 gap-2">
              <div className="relative">
                <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 rtl:left-auto rtl:right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="date"
                  required
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full text-xs pl-8 rtl:pl-2 rtl:pr-8 pr-2 py-1.5 rounded-lg bg-slate-100/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 focus:bg-white dark:focus:bg-slate-950 focus:outline-hidden focus:border-indigo-500 dark:focus:border-indigo-500 dark:[color-scheme:dark] [color-scheme:light]"
                />
              </div>

              <button
                type="button"
                onClick={() => setIsTimePickerOpen((prev) => !prev)}
                className={`w-full flex items-center justify-between gap-2 text-xs px-2.5 py-1.5 rounded-lg border transition-colors cursor-pointer ${
                  dueTime
                    ? 'bg-indigo-600/10 dark:bg-indigo-500/15 border-indigo-500/40 text-indigo-600 dark:text-indigo-300 font-semibold'
                    : 'bg-slate-100/70 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-indigo-400'
                }`}
              >
                <span className="flex items-center gap-1.5 truncate">
                  <Bell className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">
                    {dueTime
                      ? lang === 'fa'
                        ? `یادآور: ${dueTime.replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)])}`
                        : `Reminder: ${dueTime}`
                      : lang === 'fa'
                        ? 'تنظیم ساعت یادآور'
                        : 'Set Reminder Time'}
                  </span>
                </span>
                <Clock className="w-3.5 h-3.5 opacity-60 shrink-0" />
              </button>
            </div>

            {isTimePickerOpen && (
              <WheelTimePicker
                initialTime={dueTime || '21:00'}
                isRtl={lang === 'fa'}
                onConfirm={(time) => {
                  setDueTime(time);
                  setIsTimePickerOpen(false);
                }}
                onClear={
                  dueTime
                    ? () => {
                        setDueTime('');
                        setIsTimePickerOpen(false);
                      }
                    : undefined
                }
                onCancel={() => setIsTimePickerOpen(false)}
              />
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 mt-2">
              {dueDate && (
                <p className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
                  <Calendar className="w-3 h-3 shrink-0 opacity-70" />
                  <span>{formatFullDate(dueDate, lang)}</span>
                </p>
              )}
              {dueTime && !isTimePickerOpen && (
                <p className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <Bell className="w-3 h-3 shrink-0" />
                  <span>
                    {lang === 'fa'
                      ? `اعلان یادآور در ساعت ${dueTime.replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)])} ارسال می‌شود`
                      : `Notification scheduled for ${dueTime}`}
                  </span>
                </p>
              )}
            </div>
          </div>

          {/* Priority */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
              {t.priorityLabel}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {priorities.map((p) => (
                <button
                  type="button"
                  key={p.value}
                  onClick={() => setPriority(p.value)}
                  className={`p-2 rounded-lg border text-left rtl:text-right cursor-pointer transition-all ${
                    priority === p.value
                      ? 'border-indigo-500 bg-indigo-600/10 text-indigo-600 dark:border-indigo-500 dark:bg-indigo-500/15 dark:text-indigo-300 font-semibold shadow-xs'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-100/60 dark:bg-slate-900/60 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-200/50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <p className="text-xs font-semibold">{p.label}</p>
                  <p className="text-[10px] opacity-75">{p.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Space / Category */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
              {t.spaceLabel}
            </label>
            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <button
                  type="button"
                  key={cat.key}
                  onClick={() => setCategory(cat.key)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                    category === cat.key
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Recurrence & Habits */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
              {t.recurrenceLabel}
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {[
                { value: 'none', label: t.recNone },
                { value: 'daily', label: t.recDaily },
                { value: 'weekdays', label: t.recWeekdays },
                { value: 'weekly', label: t.recWeekly },
              ].map((r) => (
                <button
                  type="button"
                  key={r.value}
                  onClick={() => setRecurrence(r.value as Recurrence)}
                  className={`py-1.5 px-2 rounded-lg text-xs font-medium cursor-pointer transition-all text-center ${
                    recurrence === r.value
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'border border-slate-200 dark:border-slate-800 bg-slate-100/60 dark:bg-slate-900/60 text-slate-600 dark:text-slate-300 hover:bg-slate-200/50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          {/* Subtasks Builder (Only for new tasks or editing) */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
              {t.stepsLabel}
            </label>

            {subtasks.length > 0 && (
              <div className="space-y-1 mb-2">
                {subtasks.map((sub, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between text-xs px-2.5 py-1 rounded bg-slate-100/70 dark:bg-slate-800/50"
                  >
                    <span className="text-slate-700 dark:text-slate-300">• {sub.title}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSubtask(i)}
                      className="text-slate-400 hover:text-rose-500"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-2">
              <input
                type="text"
                value={newSubtask}
                onChange={(e) => setNewSubtask(e.target.value)}
                placeholder={t.stepPlaceholder}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSubtask(e);
                  }
                }}
                className="flex-1 text-xs px-2.5 py-1.5 rounded-lg bg-slate-100/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:bg-white dark:focus:bg-slate-950 focus:outline-hidden focus:border-indigo-500 dark:focus:border-indigo-500 text-slate-800 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500"
              />
              <button
                type="button"
                onClick={handleAddSubtask}
                className="px-2.5 py-1.5 text-xs font-medium rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>{t.addBtn}</span>
              </button>
            </div>
          </div>

          {/* Footer Submit Buttons */}
          <div className="pt-3 border-t border-[var(--fp-divider)] flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={closeTaskModal}
              className="px-3.5 py-2 rounded-[12px] text-xs font-medium text-[var(--fp-text-secondary)] hover:bg-[var(--fp-surface-subtle)] cursor-pointer transition-colors"
            >
              {t.cancelBtn}
            </button>
            <button
              type="submit"
              className="fp-btn-primary px-5 py-2 text-xs font-semibold cursor-pointer"
            >
              {editingTask ? t.saveChangesBtn : t.createTaskBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
