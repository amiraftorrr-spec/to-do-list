import { LocalNotifications } from '@capacitor/local-notifications';
import { Capacitor, registerPlugin } from '@capacitor/core';
import { Language, Task } from '@/types/todo';

interface AlarmBridgePluginType {
  scheduleAlarms(options: {
    alarms: { id: number; taskId: string; title: string; triggerAtMs: number }[];
  }): Promise<void>;
  consumeCompletedTaskIds(): Promise<{ ids: string[] }>;
  consumeFiredTaskIds(): Promise<{ ids: string[] }>;
}

const AlarmBridge = registerPlugin<AlarmBridgePluginType>('AlarmBridge');

export const NIGHTLY_NOTIFICATION_ID = 2300;
export const TOMORROW_PREVIEW_NOTIFICATION_ID = 2000;
export const TEST_NOTIFICATION_ID = 9999;
export const ACTION_TYPE_ID = 'TASK_REMINDER_ACTIONS';
export const SINGLE_TASK_ACTION_TYPE_ID = 'SINGLE_TASK_REMINDER_ACTIONS';
export const REMINDERS_CHANNEL_ID = 'tedlist_reminders';
const TASK_REMINDER_ID_MIN = 100000;

/**
 * Generates a deterministic positive integer notification ID >= 100000 for a task.
 */
export function getTaskNotificationId(taskId: string): number {
  let hash = 0;
  for (let i = 0; i < taskId.length; i++) {
    hash = (hash * 31 + taskId.charCodeAt(i)) | 0;
  }
  return TASK_REMINDER_ID_MIN + (Math.abs(hash) % 1900000000);
}

/**
 * Calculates the exact next 20:00 (8:00 PM) in Tehran timezone (Asia/Tehran).
 */
export function getNextTehran8PM(): Date {
  const now = new Date();
  const tehranTimeStr = now.toLocaleTimeString('en-US', {
    timeZone: 'Asia/Tehran',
    hour12: false,
    hour: 'numeric',
    minute: 'numeric',
  });
  const [tHour, tMin] = tehranTimeStr.split(':').map(Number);

  let hoursDiff = 20 - tHour;
  let minDiff = 0 - tMin;
  let totalMinutesUntil = hoursDiff * 60 + minDiff;
  if (totalMinutesUntil <= 0) {
    totalMinutesUntil += 24 * 60; // Next day
  }

  return new Date(now.getTime() + totalMinutesUntil * 60 * 1000);
}

/**
 * Calculates the exact next 23:00 (11:00 PM) in Tehran timezone (Asia/Tehran).
 */
export function getNextTehran11PM(): Date {
  const now = new Date();
  const tehranTimeStr = now.toLocaleTimeString('en-US', {
    timeZone: 'Asia/Tehran',
    hour12: false,
    hour: 'numeric',
    minute: 'numeric',
  });
  const [tHour, tMin] = tehranTimeStr.split(':').map(Number);

  let hoursDiff = 23 - tHour;
  let minDiff = 0 - tMin;
  let totalMinutesUntil = hoursDiff * 60 + minDiff;
  if (totalMinutesUntil <= 0) {
    totalMinutesUntil += 24 * 60; // Next day
  }

  return new Date(now.getTime() + totalMinutesUntil * 60 * 1000);
}

/**
 * Initializes notification action types and Android high-importance notification channel.
 */
export async function initNotificationActions(): Promise<void> {
  if (typeof window === 'undefined') return;

  try {
    // 1. Create Android Notification Channel for Heads-up Alert with sound & vibration
    await LocalNotifications.createChannel({
      id: REMINDERS_CHANNEL_ID,
      name: 'یادآور کارهای روزانه',
      description: 'اعلان‌های شبانه و یادآور کارهای باقیمانده tedlist',
      importance: 5, // High importance (Heads-up banner)
      visibility: 1, // Public on lockscreen
      sound: 'default',
      vibration: true,
      lights: true,
      lightColor: '#6366f1',
    });

    // 2. Register Action Types (Pull-down buttons)
    await LocalNotifications.registerActionTypes({
      types: [
        {
          id: ACTION_TYPE_ID,
          actions: [
            {
              id: 'COMPLETE_ALL',
              title: 'تیک زدن همه کارهای امروز ✓',
            },
            {
              id: 'DISMISS',
              title: 'بعداً یادآوری کن',
              destructive: true,
            },
          ],
        },
        {
          id: SINGLE_TASK_ACTION_TYPE_ID,
          actions: [
            {
              id: 'COMPLETE_TASK',
              title: 'انجام شد ✓',
            },
            {
              id: 'SNOOZE_10M',
              title: '۱۰ دقیقه دیگر یادآوری کن',
            },
          ],
        },
      ],
    });
  } catch {
    // Non-native fallback
  }
}

/**
 * Requests local notification permission if not yet granted.
 */
export async function checkAndRequestNotificationPermission(): Promise<boolean> {
  if (typeof window === 'undefined') return false;

  try {
    const status = await LocalNotifications.checkPermissions();
    if (status.display === 'granted') {
      return true;
    }
    const requested = await LocalNotifications.requestPermissions();
    return requested.display === 'granted';
  } catch {
    return false;
  }
}

/**
 * Schedules or cancels the 23:00 Tehran nightly reminder based on pending tasks.
 */
export async function scheduleNightlyReminder(pendingTodayTasks: Task[]): Promise<void> {
  if (typeof window === 'undefined') return;

  try {
    // If no tasks are pending, cancel reminder
    if (pendingTodayTasks.length === 0) {
      await LocalNotifications.cancel({
        notifications: [{ id: NIGHTLY_NOTIFICATION_ID }],
      });
      return;
    }

    const hasPermission = await checkAndRequestNotificationPermission();
    if (!hasPermission) return;

    await initNotificationActions();

    const targetDate = getNextTehran11PM();
    const count = pendingTodayTasks.length;
    const taskTitles = pendingTodayTasks.map((t) => t.title);

    let title = 'این‌ها یادت نره! 🌙';
    let body = '';

    if (count === 1) {
      title = `یادت نره: ${taskTitles[0]} 🌙`;
      body = 'یک کار انجام‌نشده برای امروز داری. برای تیک زدن پایین بکش!';
    } else {
      title = `${count} کار انجام‌نشده برای امروز 🌙`;
      body = `کارهای باقیمانده: ${taskTitles.slice(0, 3).join('، ')}${count > 3 ? ' و...' : ''}`;
    }

    await LocalNotifications.schedule({
      notifications: [
        {
          id: NIGHTLY_NOTIFICATION_ID,
          title,
          body,
          schedule: {
            at: targetDate,
            allowWhileIdle: true,
          },
          channelId: REMINDERS_CHANNEL_ID,
          smallIcon: 'ic_stat_tedlist',
          iconColor: '#6366f1',
          actionTypeId: ACTION_TYPE_ID,
          sound: 'default',
          extra: {
            type: 'nightly_reminder',
            taskCount: count,
          },
        },
      ],
    });
  } catch {
    // Graceful fallback
  }
}

/**
 * Schedules a reminder at 20:00 (8:00 PM Tehran time) for upcoming tomorrow's tasks.
 */
export async function scheduleTomorrowPreviewReminder(tomorrowTasks: Task[]): Promise<void> {
  if (typeof window === 'undefined') return;

  try {
    if (tomorrowTasks.length === 0) {
      await LocalNotifications.cancel({
        notifications: [{ id: TOMORROW_PREVIEW_NOTIFICATION_ID }],
      });
      return;
    }

    const hasPermission = await checkAndRequestNotificationPermission();
    if (!hasPermission) return;

    await initNotificationActions();

    const targetDate = getNextTehran8PM();
    const count = tomorrowTasks.length;
    const taskTitles = tomorrowTasks.map((t) => t.title);

    let title = 'برنامه فردات آماده‌ست! 📅';
    let body =
      count === 1
        ? `فردا ۱ کار برنامه‌ریزی‌شده داری: "${taskTitles[0]}"`
        : `فردا ${count} کار در برنامه داری (${taskTitles.slice(0, 2).join('، ')}...). شب آرامی داشته باشی! ✨`;

    await LocalNotifications.schedule({
      notifications: [
        {
          id: TOMORROW_PREVIEW_NOTIFICATION_ID,
          title,
          body,
          schedule: {
            at: targetDate,
            allowWhileIdle: true,
          },
          channelId: REMINDERS_CHANNEL_ID,
          smallIcon: 'ic_stat_tedlist',
          iconColor: '#6366f1',
          sound: 'default',
          extra: {
            type: 'tomorrow_preview',
            taskCount: count,
          },
        },
      ],
    });
  } catch {
    // Graceful fallback
  }
}

/**
 * Schedules a test notification to trigger exactly 10 seconds from now.
 */
export async function schedule10sTestNotification(pendingTodayTasks: Task[]): Promise<boolean> {
  if (typeof window === 'undefined') return false;

  try {
    const hasPermission = await checkAndRequestNotificationPermission();
    if (!hasPermission) return false;

    await initNotificationActions();

    const targetDate = new Date(Date.now() + 10 * 1000);
    const count = pendingTodayTasks.length;

    let title = 'این‌ها یادت نره! 🌙 (تست ۱۰ ثانیه‌ای)';
    let body = '';

    if (count === 0) {
      body = 'تمام کارهای امروز تیک خورده‌اند! اعلان تستی با موفقیت کار می‌کند.';
    } else if (count === 1) {
      body = `کار ناتمام: "${pendingTodayTasks[0].title}". برای تیک زدن پایین بکش!`;
    } else {
      body = `${count} کار انجام‌نشده داری (${pendingTodayTasks.slice(0, 2).map((t) => t.title).join('، ')}...). برای تیک زدن همه پایین بکش!`;
    }

    await LocalNotifications.schedule({
      notifications: [
        {
          id: TEST_NOTIFICATION_ID,
          title,
          body,
          schedule: {
            at: targetDate,
            allowWhileIdle: true,
          },
          channelId: REMINDERS_CHANNEL_ID,
          smallIcon: 'ic_stat_tedlist',
          iconColor: '#6366f1',
          actionTypeId: ACTION_TYPE_ID,
          sound: 'default',
          extra: {
            type: 'test_10s',
            taskCount: count,
          },
        },
      ],
    });

    return true;
  } catch (err) {
    console.error('Failed to schedule test notification:', err);
    return false;
  }
}

/**
 * Parses a task's dueDate (YYYY-MM-DD) and dueTime (HH:mm) into a local Date.
 */
function parseTaskDueDateTime(dueDate: string, dueTime: string): Date | null {
  const dateParts = dueDate.split('-').map(Number);
  const timeParts = dueTime.split(':').map(Number);
  if (dateParts.length !== 3 || timeParts.length < 2) return null;
  const [year, month, day] = dateParts;
  const [hour, minute] = timeParts;
  if ([year, month, day, hour, minute].some((n) => Number.isNaN(n))) return null;
  return new Date(year, month - 1, day, hour, minute, 0, 0);
}

/**
 * Schedules exact local notifications for all incomplete tasks that have a dueTime in the future,
 * and cancels any stale per-task notifications.
 */
export async function scheduleTaskReminders(allTasks: Task[], lang: Language = 'fa'): Promise<void> {
  if (typeof window === 'undefined') return;

  try {
    const nowMs = Date.now();
    const tasksToSchedule = allTasks
      .filter((t) => !t.completed && Boolean(t.dueDate) && Boolean(t.dueTime))
      .map((t) => ({
        task: t,
        targetDate: parseTaskDueDateTime(t.dueDate, t.dueTime as string),
      }))
      .filter((item): item is { task: Task; targetDate: Date } =>
        item.targetDate !== null && item.targetDate.getTime() > nowMs
      );

    // On native Android, schedule real phone-ringing alarms via AlarmBridge (uses device Alarm/Ringtone sound)
    if (Capacitor.isNativePlatform()) {
      const hasPermission = await checkAndRequestNotificationPermission();
      if (hasPermission) {
        await AlarmBridge.scheduleAlarms({
          alarms: tasksToSchedule.map(({ task, targetDate }) => ({
            id: getTaskNotificationId(task.id),
            taskId: task.id,
            title: task.title,
            triggerAtMs: targetDate.getTime(),
          })),
        }).catch(() => {});
      }
      return;
    }

    // Web / non-native fallback: cancel stale local notifications and schedule standard ones
    const pending = await LocalNotifications.getPending().catch(() => ({ notifications: [] }));
    const existingTaskNotifs = (pending.notifications || []).filter(
      (n) => typeof n.id === 'number' && n.id >= TASK_REMINDER_ID_MIN
    );
    if (existingTaskNotifs.length > 0) {
      await LocalNotifications.cancel({
        notifications: existingTaskNotifs.map((n) => ({ id: n.id })),
      });
    }

    if (tasksToSchedule.length === 0) return;

    const hasPermission = await checkAndRequestNotificationPermission();
    if (!hasPermission) return;

    await initNotificationActions();

    await LocalNotifications.schedule({
      notifications: tasksToSchedule.map(({ task, targetDate }) => ({
        id: getTaskNotificationId(task.id),
        title: lang === 'fa' ? `یادآوری: ${task.title} ⏰` : `Reminder: ${task.title} ⏰`,
        body:
          lang === 'fa'
            ? `زمان انجام کار «${task.title}» فرا رسید.${task.description ? ` (${task.description})` : ''}`
            : `It's time for "${task.title}".${task.description ? ` (${task.description})` : ''}`,
        schedule: {
          at: targetDate,
          allowWhileIdle: true,
        },
        channelId: REMINDERS_CHANNEL_ID,
        smallIcon: 'ic_stat_tedlist',
        iconColor: '#6366f1',
        actionTypeId: SINGLE_TASK_ACTION_TYPE_ID,
        sound: 'default',
        extra: {
          type: 'task_reminder',
          taskId: task.id,
          taskTitle: task.title,
        },
      })),
    });
  } catch {
    // Graceful fallback in non-native environments
  }
}

/**
 * Reads and clears any tasks completed directly from the native Alarm screen.
 */
export async function consumeNativeAlarmCompletedIds(): Promise<string[]> {
  if (typeof window === 'undefined' || !Capacitor.isNativePlatform()) return [];
  try {
    const res = await AlarmBridge.consumeCompletedTaskIds();
    return Array.isArray(res?.ids) ? res.ids : [];
  } catch {
    return [];
  }
}

/**
 * Reads and clears any tasks whose alarm has already rung and been dismissed/stopped,
 * so their reminder time is cleared from the task.
 */
export async function consumeNativeAlarmFiredIds(): Promise<string[]> {
  if (typeof window === 'undefined' || !Capacitor.isNativePlatform()) return [];
  try {
    const res = await AlarmBridge.consumeFiredTaskIds();
    return Array.isArray(res?.ids) ? res.ids : [];
  } catch {
    return [];
  }
}

/**
 * Snoozes a single task reminder by 10 minutes.
 */
export async function snoozeTaskReminder(
  taskId: string,
  taskTitle: string,
  lang: Language = 'fa'
): Promise<void> {
  if (typeof window === 'undefined' || !taskId) return;

  try {
    const hasPermission = await checkAndRequestNotificationPermission();
    if (!hasPermission) return;

    await initNotificationActions();

    const targetDate = new Date(Date.now() + 10 * 60 * 1000);
    await LocalNotifications.schedule({
      notifications: [
        {
          id: getTaskNotificationId(taskId),
          title: lang === 'fa' ? `یادآوری مجدد: ${taskTitle} ⏰` : `Snoozed Reminder: ${taskTitle} ⏰`,
          body:
            lang === 'fa'
              ? `یادآوری کار «${taskTitle}» (۱۰ دقیقه بعد)`
              : `Reminder for "${taskTitle}" (10m snooze)`,
          schedule: {
            at: targetDate,
            allowWhileIdle: true,
          },
          channelId: REMINDERS_CHANNEL_ID,
          smallIcon: 'ic_stat_tedlist',
          iconColor: '#6366f1',
          actionTypeId: SINGLE_TASK_ACTION_TYPE_ID,
          sound: 'default',
          extra: {
            type: 'task_reminder',
            taskId,
            taskTitle,
          },
        },
      ],
    });
  } catch {
    // Graceful fallback
  }
}
