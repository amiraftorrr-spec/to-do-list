'use client';

import React, { useRef, useLayoutEffect, useState } from 'react';
import { Sun, Layers, Plus, StickyNote, CalendarDays } from 'lucide-react';
import { ViewMode } from '@/types/todo';
import { triggerHaptic } from '@/lib/haptics';

interface MobileBottomNavProps {
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  isQuickMenuOpen: boolean;
  onToggleQuickMenu: () => void;
  isPushed?: boolean;
  isRtl?: boolean;
  labels: {
    today: string;
    tasks: string;
    notes: string;
    calendar: string;
    newTask: string;
  };
}

export function MobileBottomNav({
  viewMode,
  setViewMode,
  isQuickMenuOpen,
  onToggleQuickMenu,
  isPushed = false,
  isRtl = true,
  labels,
}: MobileBottomNavProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Partial<Record<ViewMode, HTMLButtonElement | null>>>({});
  const [pillStyle, setPillStyle] = useState<{ left: number; width: number; visible: boolean }>({
    left: 0,
    width: 0,
    visible: false,
  });

  const updatePill = () => {
    const activeBtn = tabRefs.current[viewMode];
    const container = containerRef.current;
    if (!activeBtn || !container) {
      setPillStyle((prev) => ({ ...prev, visible: false }));
      return;
    }
    setPillStyle({
      left: activeBtn.offsetLeft,
      width: activeBtn.offsetWidth,
      visible: true,
    });
  };

  useLayoutEffect(() => {
    updatePill();
    window.addEventListener('resize', updatePill);
    return () => window.removeEventListener('resize', updatePill);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewMode, labels.today, labels.tasks, labels.notes, labels.calendar]);

  const handleSelect = (mode: ViewMode) => {
    triggerHaptic('light');
    setViewMode(mode);
  };

  const renderTab = (
    mode: ViewMode,
    icon: React.ReactNode,
    label: string
  ) => {
    const active = viewMode === mode;
    return (
      <button
        type="button"
        ref={(el) => {
          tabRefs.current[mode] = el;
        }}
        onClick={() => handleSelect(mode)}
        className="relative z-10 w-full flex flex-col items-center justify-center gap-0.5 py-2 px-1 rounded-[20px] cursor-pointer select-none transition-all duration-200 active:scale-90"
        style={{
          color: active ? 'var(--fp-primary)' : 'var(--fp-text-muted)',
        }}
        title={label}
      >
        <span
          className={`transition-transform duration-300 ${
            active ? 'scale-110 -translate-y-0.5' : 'scale-100'
          }`}
          style={{ transitionTimingFunction: 'cubic-bezier(0.34, 1.56, 0.64, 1)' }}
        >
          {icon}
        </span>
        <span
          className={`text-[10px] truncate max-w-full leading-tight transition-all duration-200 ${
            active ? 'font-bold opacity-100' : 'font-medium opacity-80'
          }`}
        >
          {label}
        </span>
      </button>
    );
  };

  return (
    <div
      className="md:hidden fixed inset-x-0 bottom-0 z-30 px-4 pointer-events-none"
      style={{
        paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 12px)',
        transform: isPushed
          ? isRtl
            ? 'translateX(-280px) scale(0.94)'
            : 'translateX(280px) scale(0.94)'
          : 'translateX(0) scale(1)',
        opacity: isPushed ? 0.4 : 1,
        transition:
          'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 320ms ease',
      }}
    >
      <nav
        aria-label="Mobile Navigation"
        className="pointer-events-auto max-w-md mx-auto rounded-[28px] p-1.5 transition-colors"
        style={{
          backgroundColor: 'var(--fp-glass-bg)',
          backdropFilter: 'blur(20px) saturate(180%)',
          WebkitBackdropFilter: 'blur(20px) saturate(180%)',
          border: '1px solid var(--fp-glass-border)',
          boxShadow: 'var(--fp-shadow-island), inset 0 1px 0 var(--fp-glass-highlight)',
        }}
      >
        <div
          ref={containerRef}
          className="relative grid grid-cols-5 items-center justify-items-center"
        >
          {/* Sliding Active Pill Indicator */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0.5 bottom-0.5 rounded-[20px] z-0"
            style={{
              left: pillStyle.left,
              width: pillStyle.width,
              opacity: pillStyle.visible ? 1 : 0,
              backgroundColor: 'var(--fp-primary-soft)',
              border: '1px solid var(--fp-glass-border)',
              transition:
                'left 320ms cubic-bezier(0.34, 1.56, 0.64, 1), width 320ms cubic-bezier(0.34, 1.56, 0.64, 1), opacity 180ms ease',
            }}
          />

          {renderTab('today', <Sun className="w-[18px] h-[18px]" />, labels.today)}
          {renderTab('all', <Layers className="w-[18px] h-[18px]" />, labels.tasks)}

          {/* Central Quick Add Button */}
          <div className="relative z-10 flex items-center justify-center">
            <button
              type="button"
              onClick={() => {
                triggerHaptic('medium');
                onToggleQuickMenu();
              }}
              className="fp-btn-primary w-11 h-11 rounded-[18px] flex items-center justify-center cursor-pointer transition-transform duration-300 active:scale-90"
              style={{
                boxShadow: 'var(--fp-shadow-md)',
                transitionTimingFunction: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
              }}
              aria-label={labels.newTask}
            >
              <Plus
                className={`w-5 h-5 stroke-[2.5] transition-transform duration-300 ${
                  isQuickMenuOpen ? 'rotate-45 scale-110' : 'rotate-0'
                }`}
              />
            </button>
          </div>

          {renderTab('notes', <StickyNote className="w-[18px] h-[18px]" />, labels.notes)}
          {renderTab('upcoming', <CalendarDays className="w-[18px] h-[18px]" />, labels.calendar)}
        </div>
      </nav>
    </div>
  );
}
