'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Bell, Check, Trash2 } from 'lucide-react';
import { triggerHaptic } from '@/lib/haptics';

const ITEM_HEIGHT = 44; // px per wheel row (3 rows visible = 132px)
const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = Array.from({ length: 60 }, (_, i) => i);

function toPersianDigits(str: string): string {
  const fa = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return str.replace(/\d/g, (d) => fa[Number(d)]);
}

function formatTwo(num: number, isRtl: boolean): string {
  const padded = String(num).padStart(2, '0');
  return isRtl ? toPersianDigits(padded) : padded;
}

interface DrumColumnProps {
  items: number[];
  value: number;
  onChange: (val: number) => void;
  isRtl: boolean;
  label: string;
}

function DrumColumn({ items, value, onChange, isRtl, label }: DrumColumnProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const scrollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isProgrammaticRef = useRef(true);
  const hasMountedRef = useRef(false);
  const dragStateRef = useRef<{ active: boolean; startY: number; startScrollTop: number }>({
    active: false,
    startY: 0,
    startScrollTop: 0,
  });

  // Sync scroll position on mount (instant) and when value changes externally
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const targetTop = value * ITEM_HEIGHT;

    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      isProgrammaticRef.current = true;
      el.scrollTop = targetTop;
      const raf = requestAnimationFrame(() => {
        isProgrammaticRef.current = false;
      });
      return () => cancelAnimationFrame(raf);
    }

    if (Math.abs(el.scrollTop - targetTop) > 2) {
      isProgrammaticRef.current = true;
      el.scrollTo({ top: targetTop, behavior: 'smooth' });
      const t = setTimeout(() => {
        isProgrammaticRef.current = false;
      }, 300);
      return () => clearTimeout(t);
    }
  }, [value]);

  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;

    if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);

    const idx = Math.round(el.scrollTop / ITEM_HEIGHT);
    const clamped = Math.max(0, Math.min(items.length - 1, idx));

    if (!isProgrammaticRef.current && clamped !== value) {
      triggerHaptic('light');
      onChange(clamped);
    }

    // Snap cleanly after scroll settles
    scrollTimerRef.current = setTimeout(() => {
      if (!scrollRef.current) return;
      const finalIdx = Math.max(0, Math.min(items.length - 1, Math.round(scrollRef.current.scrollTop / ITEM_HEIGHT)));
      const alignedTop = finalIdx * ITEM_HEIGHT;
      if (Math.abs(scrollRef.current.scrollTop - alignedTop) > 1) {
        scrollRef.current.scrollTo({ top: alignedTop, behavior: 'smooth' });
      }
      if (finalIdx !== value) {
        onChange(finalIdx);
      }
    }, 90);
  }, [items.length, onChange, value]);

  // Allow mouse drag on desktop browsers in addition to native touch swipe
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const el = scrollRef.current;
    if (!el) return;
    dragStateRef.current = {
      active: true,
      startY: e.clientY,
      startScrollTop: el.scrollTop,
    };
    el.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active || e.pointerType !== 'mouse') return;
    const el = scrollRef.current;
    if (!el) return;
    const delta = e.clientY - dragStateRef.current.startY;
    el.scrollTop = dragStateRef.current.startScrollTop - delta;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    dragStateRef.current.active = false;
    try {
      scrollRef.current?.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const selectItem = (item: number) => {
    const el = scrollRef.current;
    if (!el) return;
    triggerHaptic('light');
    onChange(item);
    el.scrollTo({ top: item * ITEM_HEIGHT, behavior: 'smooth' });
  };

  return (
    <div className="flex flex-col items-center select-none">
      <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500 mb-1">
        {label}
      </span>
      <div className="relative w-20 h-[132px] overflow-hidden">
        {/* Center selection pill */}
        <div
          className="pointer-events-none absolute inset-x-1 top-1/2 -translate-y-1/2 h-[44px] rounded-[12px] z-0"
          style={{
            backgroundColor: 'var(--fp-primary-soft)',
            border: '1px solid var(--fp-border)',
          }}
        />

        {/* Top & Bottom subtle drum fade */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-9 bg-gradient-to-b from-[var(--fp-surface)] to-transparent z-10" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-9 bg-gradient-to-t from-[var(--fp-surface)] to-transparent z-10" />

        {/* Scrollable Drum */}
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative z-1 h-full overflow-y-auto snap-y snap-mandatory no-scrollbar cursor-grab active:cursor-grabbing"
          style={{
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
            WebkitOverflowScrolling: 'touch',
          }}
        >
          {/* Top spacer (1 item height) */}
          <div style={{ height: ITEM_HEIGHT }} />

          {items.map((item) => {
            const isSelected = item === value;
            return (
              <button
                type="button"
                key={item}
                onClick={() => selectItem(item)}
                className={`w-full flex items-center justify-center snap-center transition-all duration-150 tabular-nums cursor-pointer ${
                  isSelected
                    ? 'text-2xl font-bold scale-105'
                    : 'text-base font-medium opacity-55 hover:opacity-85'
                }`}
                style={{
                  height: ITEM_HEIGHT,
                  color: isSelected ? 'var(--fp-primary)' : 'var(--fp-text-muted)',
                }}
              >
                {formatTwo(item, isRtl)}
              </button>
            );
          })}

          {/* Bottom spacer (1 item height) */}
          <div style={{ height: ITEM_HEIGHT }} />
        </div>
      </div>
    </div>
  );
}

interface WheelTimePickerProps {
  initialTime?: string; // HH:mm
  onConfirm: (time: string) => void;
  onClear?: () => void;
  onCancel?: () => void;
  isRtl: boolean;
}

export function WheelTimePicker({
  initialTime,
  onConfirm,
  onClear,
  onCancel,
  isRtl,
}: WheelTimePickerProps) {
  const parseInitial = () => {
    if (initialTime && /^\d{1,2}:\d{2}$/.test(initialTime)) {
      const [h, m] = initialTime.split(':').map(Number);
      if (h >= 0 && h <= 23 && m >= 0 && m <= 59) {
        return { h, m };
      }
    }
    return { h: 21, m: 0 };
  };

  const init = parseInitial();
  const [hour, setHour] = useState<number>(init.h);
  const [minute, setMinute] = useState<number>(init.m);

  useEffect(() => {
    if (initialTime && /^\d{1,2}:\d{2}$/.test(initialTime)) {
      const [h, m] = initialTime.split(':').map(Number);
      if (h >= 0 && h <= 23 && m >= 0 && m <= 59) {
        setHour(h);
        setMinute(m);
      }
    }
  }, [initialTime]);

  const formattedTime = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  const displayTime = isRtl ? toPersianDigits(formattedTime) : formattedTime;

  return (
    <div className="mt-2 fp-surface rounded-[18px] p-3.5">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--fp-text-primary)]">
          <Bell className="w-3.5 h-3.5" style={{ color: 'var(--fp-peach-fg)' }} />
          <span>{isRtl ? 'انتخاب ساعت یادآور' : 'Set Reminder Time'}</span>
        </div>
        <span
          className="text-xs font-mono font-bold px-2 py-0.5 rounded-[8px]"
          style={{
            backgroundColor: 'var(--fp-peach)',
            color: 'var(--fp-peach-fg)',
          }}
        >
          {displayTime}
        </span>
      </div>

      {/* Samsung Alarm Style Dual Drum (always LTR: Hour : Minute) */}
      <div
        dir="ltr"
        className="flex items-center justify-center gap-3 py-1"
      >
        <DrumColumn
          items={HOURS}
          value={hour}
          onChange={setHour}
          isRtl={isRtl}
          label={isRtl ? 'ساعت' : 'Hour'}
        />

        <span className="text-2xl font-bold text-slate-400 dark:text-slate-500 pt-4 select-none">
          :
        </span>

        <DrumColumn
          items={MINUTES}
          value={minute}
          onChange={setMinute}
          isRtl={isRtl}
          label={isRtl ? 'دقیقه' : 'Min'}
        />
      </div>

      <p className="text-[10px] text-center text-slate-400 dark:text-slate-500 mt-1 mb-3">
        {isRtl
          ? 'ساعت و دقیقه را به بالا یا پایین بکشید و تایید کنید'
          : 'Swipe up or down to choose hour & minute, then confirm'}
      </p>

      <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-100 dark:border-slate-800">
        {onClear ? (
          <button
            type="button"
            onClick={onClear}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{isRtl ? 'حذف یادآور' : 'Remove'}</span>
          </button>
        ) : onCancel ? (
          <button
            type="button"
            onClick={onCancel}
            className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {isRtl ? 'انصراف' : 'Cancel'}
          </button>
        ) : (
          <span />
        )}

        <button
          type="button"
          onClick={() => {
            triggerHaptic('success');
            onConfirm(formattedTime);
          }}
          className="fp-btn-primary flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold cursor-pointer"
        >
          <Check className="w-3.5 h-3.5" />
          <span>{isRtl ? `تایید ساعت ${displayTime}` : `Confirm ${displayTime}`}</span>
        </button>
      </div>
    </div>
  );
}
