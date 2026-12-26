'use client';

import React from 'react';
import { useTodo } from '@/context/TodoContext';
import { CURRENT_APP_VERSION } from '@/constants/version';
import {
  Sparkles,
  X,
  Smartphone,
  Layers,
  Zap,
  CheckCircle2,
} from 'lucide-react';
import { triggerHaptic } from '@/lib/haptics';

export function ReleaseNotesModal({
  isOpen,
  onClose,
  version = CURRENT_APP_VERSION,
}: {
  isOpen: boolean;
  onClose: () => void;
  version?: string;
}) {
  const { lang } = useTodo();

  if (!isOpen) return null;

  const handleAcknowledge = () => {
    triggerHaptic('success');
    onClose();
  };

  const isRtl = lang === 'fa';

  const features = [
    {
      icon: Zap,
      color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
      title: isRtl ? 'رفع گیرکردن برنامه هنگام اجرا' : 'Fixed startup loading hang',
      desc: isRtl
        ? 'نمایش مستقیم برنامه هنگام اجرا و حذف صفحهٔ بارگذاری مسدودکننده؛ همراه با به‌روزرسانی نسخهٔ برنامه.'
        : 'The app now opens directly without a blocking startup screen, with an updated app version.',
    },
    {
      icon: Smartphone,
      color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
      title: isRtl ? 'تقویم هوشمند شمسی و میلادی' : 'Smart Solar Hijri & Gregorian Calendar',
      desc: isRtl
        ? 'پشتیبانی کامل از تاریخ ایرانی در زبان فارسی و تاریخ میلادی در زبان انگلیسی، همراه با مینی تقویم انتخاب تاریخ.'
        : 'Full support for Iranian calendar in Persian and Gregorian calendar in English with interactive date picker.',
    },
    {
      icon: Layers,
      color: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
      title: isRtl ? 'ریسپانسیو کامل نوار ناوبری پایین' : 'Full Navigation Bar Responsiveness',
      desc: isRtl
        ? 'نمایش کامل عنوان تمام تب‌ها بدون بریدگی در انواع ابعاد گوشی‌های موبایل.'
        : 'Clean and complete tab titles without any truncation across all mobile screen sizes.',
    },
  ];

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center sm:p-4 bg-black/45"
      onClick={onClose}
    >
      <div
        className="fp-sheet w-full sm:max-w-lg rounded-t-[24px] sm:rounded-[24px] overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-[var(--fp-divider)] flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-[14px] flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--fp-primary-soft)', color: 'var(--fp-primary)' }}
            >
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-[var(--fp-text-primary)]">
                  {isRtl ? 'ویژگی‌های نسخه جدید' : "What's New"}
                </h3>
                <span
                  className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-[8px]"
                  style={{ backgroundColor: 'var(--fp-primary-soft)', color: 'var(--fp-primary)' }}
                >
                  v{version}
                </span>
              </div>
              <p className="text-[11px] text-[var(--fp-text-muted)] mt-0.5">
                {isRtl
                  ? 'تغییرات و بهبودهای این نسخه'
                  : 'Latest improvements and features'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-[10px] text-[var(--fp-text-muted)] hover:text-[var(--fp-text-primary)] hover:bg-[var(--fp-surface-subtle)] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Feature List (Scrollable) */}
        <div className="p-5 overflow-y-auto space-y-2.5 flex-1 text-xs">
          {features.map((feat, idx) => {
            const IconComp = feat.icon;
            return (
              <div
                key={idx}
                className="p-3.5 rounded-[16px] bg-[var(--fp-surface-subtle)] border border-[var(--fp-border)] flex items-start gap-3"
              >
                <div
                  className="p-2 rounded-[10px] shrink-0 mt-0.5"
                  style={{ backgroundColor: 'var(--fp-primary-soft)', color: 'var(--fp-primary)' }}
                >
                  <IconComp className="w-4 h-4" />
                </div>
                <div className="space-y-0.5 min-w-0">
                  <h4 className="font-semibold text-[var(--fp-text-primary)]">
                    {feat.title}
                  </h4>
                  <p className="text-[var(--fp-text-muted)] leading-relaxed text-[11px]">
                    {feat.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-[var(--fp-divider)] flex items-center justify-end">
          <button
            type="button"
            onClick={handleAcknowledge}
            className="fp-btn-primary w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2 text-xs font-semibold cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{isRtl ? 'متوجه شدم' : 'Got it'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
