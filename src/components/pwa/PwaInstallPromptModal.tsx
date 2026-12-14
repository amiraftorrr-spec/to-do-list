'use client';

import React, { useState, useEffect } from 'react';
import { useTodo } from '@/context/TodoContext';
import { Download, X, CheckCircle2, Smartphone, ShieldCheck, Sparkles } from 'lucide-react';
import { isAppInstalledOrNative } from '@/lib/platform';
import { CURRENT_APP_VERSION } from '@/constants/version';

export function PwaInstallPromptModal() {
  return null;
}
