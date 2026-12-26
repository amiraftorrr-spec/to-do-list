'use client';

import React, { useState, useRef } from 'react';
import { useTodo } from '@/context/TodoContext';
import { exportDataAsJSON, importDataFromJSON, saveTasksToStorage, getInitialSeedTasks } from '@/lib/storage';
import { X, Download, Upload, RotateCcw, ShieldCheck, Check } from 'lucide-react';

export function BackupModal() {
  const {
    isBackupModalOpen,
    setIsBackupModalOpen,
    tasks,
    reloadFromStorage,
    t,
  } = useTodo();

  const [message, setMessage] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isBackupModalOpen) return null;

  const handleExport = () => {
    exportDataAsJSON();
    setMessage(t.backupDownloaded);
    setIsSuccess(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const result = importDataFromJSON(content);
      if (result.success) {
        reloadFromStorage();
        setMessage(t.restoredSuccess(result.taskCount));
        setIsSuccess(true);
      } else {
        setMessage(result.message);
        setIsSuccess(false);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleReset = () => {
    if (window.confirm(t.resetConfirm)) {
      saveTasksToStorage([]);
      reloadFromStorage();
      setMessage(t.restoredSuccess(0));
      setIsSuccess(true);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/45"
      onClick={() => setIsBackupModalOpen(false)}
    >
      <div
        className="fp-sheet w-full sm:max-w-md rounded-t-[24px] sm:rounded-[24px] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--fp-divider)]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4" style={{ color: 'var(--fp-success)' }} />
            <h3 className="text-sm font-bold text-[var(--fp-text-primary)]">
              {t.backupTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setIsBackupModalOpen(false)}
            className="p-1.5 rounded-[10px] text-[var(--fp-text-muted)] hover:text-[var(--fp-text-primary)] hover:bg-[var(--fp-surface-subtle)] cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4 text-xs text-[var(--fp-text-secondary)]">
          <p className="leading-relaxed">
            {t.backupIntro}
          </p>

          <div className="p-3 rounded-[14px] bg-[var(--fp-surface-subtle)] flex items-center justify-between text-xs">
            <span className="text-[var(--fp-text-muted)]">{t.storedOnDevice(tasks.length)}</span>
          </div>

          {message && (
            <div
              className="p-3 rounded-[14px] text-xs flex items-center gap-2 font-medium"
              style={
                isSuccess
                  ? { backgroundColor: 'var(--fp-mint)', color: 'var(--fp-mint-fg)' }
                  : { backgroundColor: 'var(--fp-error-soft)', color: 'var(--fp-error)' }
              }
            >
              <Check className="w-3.5 h-3.5 shrink-0" />
              <span>{message}</span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={handleExport}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-[14px] border border-[var(--fp-border)] hover:bg-[var(--fp-surface-subtle)] text-[var(--fp-text-primary)] font-medium transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4 text-[var(--fp-text-muted)]" />
              <span>{t.exportJson}</span>
            </button>

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".json"
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-[14px] border border-[var(--fp-border)] hover:bg-[var(--fp-surface-subtle)] text-[var(--fp-text-primary)] font-medium transition-colors cursor-pointer"
            >
              <Upload className="w-4 h-4 text-[var(--fp-text-muted)]" />
              <span>{t.restoreJson}</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-[12px] text-[var(--fp-text-muted)] hover:text-[var(--fp-error)] font-medium transition-colors cursor-pointer text-[11px]"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{t.resetSample}</span>
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-[var(--fp-divider)] flex justify-end">
          <button
            type="button"
            onClick={() => setIsBackupModalOpen(false)}
            className="fp-btn-primary px-4 py-1.5 text-xs font-semibold cursor-pointer"
          >
            {t.closeBtn}
          </button>
        </div>
      </div>
    </div>
  );
}
