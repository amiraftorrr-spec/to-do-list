'use client';

import React from 'react';
import { Priority } from '@/types/todo';

export function SectionHeader({
  title,
  count,
  action,
}: {
  title: string;
  count?: number;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3 px-0.5">
      <div className="flex items-center gap-2">
        <h3 className="text-[13px] font-semibold text-[var(--fp-text-secondary)]">
          {title}
        </h3>
        {typeof count === 'number' && (
          <span className="text-[11px] font-mono font-medium px-1.5 py-0.5 rounded-[8px] bg-[var(--fp-surface-subtle)] text-[var(--fp-text-muted)]">
            {count}
          </span>
        )}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}

export function ProgressIndicator({
  percent,
  label,
  summary,
}: {
  percent: number;
  label: string;
  summary: string;
}) {
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <div className="fp-surface rounded-[20px] p-4 transition-colors">
      <div className="flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-semibold text-[var(--fp-text-primary)] truncate">
            {label}
          </span>
          <span className="text-[var(--fp-text-muted)] font-mono shrink-0">
            {summary}
          </span>
        </div>
        <span
          className="font-mono font-semibold text-xs px-2 py-0.5 rounded-[10px] shrink-0"
          style={{
            backgroundColor: clamped === 100 ? 'var(--fp-mint)' : 'var(--fp-primary-soft)',
            color: clamped === 100 ? 'var(--fp-mint-fg)' : 'var(--fp-primary)',
          }}
        >
          {clamped}%
        </span>
      </div>
      <div className="w-full h-2 rounded-full mt-3 overflow-hidden bg-[var(--fp-surface-subtle)]">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{
            width: `${clamped}%`,
            backgroundColor: clamped === 100 ? 'var(--fp-mint)' : 'var(--fp-primary)',
            transitionTimingFunction: 'var(--fp-ease)',
          }}
        />
      </div>
    </div>
  );
}

export function PriorityIndicator({
  priority,
  label,
}: {
  priority: Priority;
  label: string;
}) {
  const getStyles = (): React.CSSProperties => {
    switch (priority) {
      case 'urgent':
        return {
          backgroundColor: 'var(--fp-error-soft)',
          color: 'var(--fp-error)',
        };
      case 'high':
        return {
          backgroundColor: 'var(--fp-peach)',
          color: 'var(--fp-peach-fg)',
        };
      case 'medium':
        return {
          backgroundColor: 'var(--fp-yellow)',
          color: 'var(--fp-yellow-fg)',
        };
      case 'low':
      default:
        return {
          backgroundColor: 'var(--fp-surface-subtle)',
          color: 'var(--fp-text-muted)',
        };
    }
  };

  return (
    <span
      className="inline-flex items-center text-[10px] font-semibold px-2 py-0.5 rounded-[8px]"
      style={getStyles()}
    >
      {label}
    </span>
  );
}

export function EmptyState({
  icon,
  title,
  subtitle,
  action,
  tone = 'primary',
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  action?: React.ReactNode;
  tone?: 'primary' | 'mint' | 'peach' | 'pink';
}) {
  const iconBg: Record<string, { bg: string; fg: string }> = {
    primary: { bg: 'var(--fp-primary-soft)', fg: 'var(--fp-primary)' },
    mint: { bg: 'var(--fp-mint)', fg: 'var(--fp-mint-fg)' },
    peach: { bg: 'var(--fp-peach)', fg: 'var(--fp-peach-fg)' },
    pink: { bg: 'var(--fp-pink)', fg: 'var(--fp-pink-fg)' },
  };
  const palette = iconBg[tone] || iconBg.primary;

  return (
    <div className="rounded-[20px] border border-dashed border-[var(--fp-border)] bg-[var(--fp-surface)]/70 py-10 px-6 flex flex-col items-center justify-center text-center fp-fade-in">
      <div
        className="w-11 h-11 rounded-[16px] flex items-center justify-center mb-3"
        style={{ backgroundColor: palette.bg, color: palette.fg }}
      >
        {icon}
      </div>
      <h4 className="text-sm font-semibold text-[var(--fp-text-primary)]">
        {title}
      </h4>
      <p className="text-xs text-[var(--fp-text-muted)] max-w-xs mt-1 leading-relaxed">
        {subtitle}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
