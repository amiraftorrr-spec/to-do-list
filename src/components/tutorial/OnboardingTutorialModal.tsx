'use client';

import React, { useState } from 'react';
import { useTodo } from '@/context/TodoContext';
import { Sun, CalendarDays, Award, ShieldCheck, ArrowRight, ArrowLeft, X } from 'lucide-react';

export function OnboardingTutorialModal() {
  const {
    isTutorialOpen,
    completeTutorial,
    t,
    lang,
  } = useTodo();

  const [step, setStep] = useState(0);

  if (!isTutorialOpen) return null;

  const steps = [
    {
      icon: Sun,
      title: t.tutorialStep1Title,
      desc: t.tutorialStep1Desc,
    },
    {
      icon: CalendarDays,
      title: t.tutorialStep2Title,
      desc: t.tutorialStep2Desc,
    },
    {
      icon: Award,
      title: t.tutorialStep3Title,
      desc: t.tutorialStep3Desc,
    },
    {
      icon: ShieldCheck,
      title: t.tutorialStep4Title,
      desc: t.tutorialStep4Desc,
    },
  ];

  const current = steps[step];
  const IconComponent = current.icon;
  const isLast = step === steps.length - 1;

  const handleNext = () => {
    if (isLast) {
      completeTutorial();
    } else {
      setStep(step + 1);
    }
  };

  const handlePrev = () => {
    if (step > 0) {
      setStep(step - 1);
    }
  };

  const isRtl = lang === 'fa';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/45"
      onClick={completeTutorial}
    >
      <div
        className="fp-sheet w-full sm:max-w-md rounded-t-[24px] sm:rounded-[24px] overflow-hidden flex flex-col p-6 space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[var(--fp-text-primary)]">
              {t.tutorialTitle}
            </h2>
            <p className="text-xs text-[var(--fp-text-muted)] mt-0.5">
              {t.tutorialSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={completeTutorial}
            className="p-1.5 rounded-[10px] text-[var(--fp-text-muted)] hover:text-[var(--fp-text-primary)] hover:bg-[var(--fp-surface-subtle)] cursor-pointer transition-colors"
            title={t.tutorialSkip}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step Content */}
        <div className="py-2 space-y-4 text-center sm:text-start">
          <div
            className="w-11 h-11 rounded-[14px] flex items-center justify-center mx-auto sm:mx-0"
            style={{ backgroundColor: 'var(--fp-primary-soft)', color: 'var(--fp-primary)' }}
          >
            <IconComponent className="w-5 h-5" />
          </div>

          <div className="space-y-1.5">
            <h3 className="text-sm font-bold text-[var(--fp-text-primary)]">
              {current.title}
            </h3>
            <p className="text-xs text-[var(--fp-text-secondary)] leading-relaxed">
              {current.desc}
            </p>
          </div>
        </div>

        {/* Indicator dots & navigation */}
        <div className="pt-3 border-t border-[var(--fp-divider)] flex items-center justify-between">
          {/* Step dots */}
          <div className="flex items-center gap-1.5">
            {steps.map((_, i) => (
              <span
                key={i}
                className="h-1.5 rounded-full transition-all duration-300"
                style={{
                  width: i === step ? '24px' : '6px',
                  backgroundColor: i === step ? 'var(--fp-primary)' : 'var(--fp-border)',
                }}
              />
            ))}
          </div>

          {/* Buttons */}
          <div className="flex items-center gap-2">
            {step > 0 && (
              <button
                type="button"
                onClick={handlePrev}
                className="px-3 py-1.5 rounded-[12px] text-xs font-medium text-[var(--fp-text-secondary)] hover:bg-[var(--fp-surface-subtle)] cursor-pointer flex items-center gap-1 transition-colors"
              >
                {isRtl ? <ArrowRight className="w-3.5 h-3.5" /> : <ArrowLeft className="w-3.5 h-3.5" />}
                <span>{t.tutorialPrev}</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleNext}
              className="fp-btn-primary px-4 py-1.5 text-xs font-semibold cursor-pointer flex items-center gap-1.5"
            >
              <span>{isLast ? t.tutorialStart : t.tutorialNext}</span>
              {!isLast && (
                isRtl ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
