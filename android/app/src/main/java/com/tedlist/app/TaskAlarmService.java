package com.tedlist.app;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.media.AudioAttributes;
import android.media.MediaPlayer;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.VibrationEffect;
import android.os.Vibrator;
import androidx.annotation.Nullable;
import androidx.core.app.NotificationCompat;

public class TaskAlarmService extends Service {

    public static final String CHANNEL_ID = "tedlist_alarm_channel";
    public static final String ACTION_STOP = "com.tedlist.app.ACTION_STOP_ALARM";
    public static final String ACTION_COMPLETE = "com.tedlist.app.ACTION_COMPLETE_ALARM";
    public static final String ACTION_SNOOZE = "com.tedlist.app.ACTION_SNOOZE_ALARM";
    public static final String PREFS_COMPLETED = "tedlist_alarm_completed_prefs";
    public static final String PREFS_FIRED = "tedlist_alarm_fired_prefs";

    private MediaPlayer mediaPlayer;
    private Vibrator vibrator;
    private String currentTaskId;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private final Runnable autoStopRunnable = () -> {
        if (currentTaskId != null && !currentTaskId.isEmpty()) {
            markTaskFiredNative(this, currentTaskId);
        }
        stopAlarmAndService();
    };

    @Override
    public void onCreate() {
        super.onCreate();
        createAlarmChannel();
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent == null) {
            stopSelf();
            return START_NOT_STICKY;
        }

        String action = intent.getAction();
        String taskId = intent.getStringExtra(TaskAlarmReceiver.EXTRA_TASK_ID);
        String taskTitle = intent.getStringExtra(TaskAlarmReceiver.EXTRA_TASK_TITLE);
        int alarmId = intent.getIntExtra(TaskAlarmReceiver.EXTRA_ALARM_ID, 100001);

        if (ACTION_STOP.equals(action)) {
            String stopTaskId = (taskId != null && !taskId.isEmpty()) ? taskId : currentTaskId;
            if (stopTaskId != null && !stopTaskId.isEmpty()) {
                markTaskFiredNative(this, stopTaskId);
            }
            stopAlarmAndService();
            return START_NOT_STICKY;
        }

        if (ACTION_COMPLETE.equals(action)) {
            String completeTaskId = (taskId != null && !taskId.isEmpty()) ? taskId : currentTaskId;
            if (completeTaskId != null && !completeTaskId.isEmpty()) {
                markTaskCompletedNative(this, completeTaskId);
                markTaskFiredNative(this, completeTaskId);
            }
            stopAlarmAndService();
            return START_NOT_STICKY;
        }

        if (ACTION_SNOOZE.equals(action)) {
            scheduleSnooze(this, alarmId, taskId, taskTitle != null ? taskTitle : "کار یادآوری‌شده");
            stopAlarmAndService();
            return START_NOT_STICKY;
        }

        currentTaskId = taskId;

        if (taskTitle == null || taskTitle.isEmpty()) {
            taskTitle = "کار یادآوری‌شده";
        }

        Notification notification = buildAlarmNotification(alarmId, taskId, taskTitle);
        startForeground(9001, notification);

        startRinging();
        startVibrating();

        // Auto-stop after 60 seconds so the alarm never rings indefinitely
        handler.removeCallbacks(autoStopRunnable);
        handler.postDelayed(autoStopRunnable, 60_000L);

        return START_NOT_STICKY;
    }

    private void startRinging() {
        stopRinging();
        try {
            Uri alarmUri = RingtoneManager.getActualDefaultRingtoneUri(this, RingtoneManager.TYPE_ALARM);
            if (alarmUri == null) {
                alarmUri = RingtoneManager.getActualDefaultRingtoneUri(this, RingtoneManager.TYPE_RINGTONE);
            }
            if (alarmUri == null) {
                alarmUri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);
            }

            if (alarmUri != null) {
                mediaPlayer = new MediaPlayer();
                mediaPlayer.setDataSource(this, alarmUri);
                mediaPlayer.setAudioAttributes(
                        new AudioAttributes.Builder()
                                .setUsage(AudioAttributes.USAGE_ALARM)
                                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                                .build()
                );
                mediaPlayer.setLooping(true);
                mediaPlayer.prepare();
                mediaPlayer.start();
            }
        } catch (Exception ignored) {
            // Fallback silently if audio focus/device fails
        }
    }

    private void stopRinging() {
        try {
            if (mediaPlayer != null) {
                if (mediaPlayer.isPlaying()) {
                    mediaPlayer.stop();
                }
                mediaPlayer.release();
                mediaPlayer = null;
            }
        } catch (Exception ignored) {
            mediaPlayer = null;
        }
    }

    private void startVibrating() {
        try {
            vibrator = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
            if (vibrator != null && vibrator.hasVibrator()) {
                long[] pattern = {0, 500, 400, 500, 400};
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    vibrator.vibrate(VibrationEffect.createWaveform(pattern, 0));
                } else {
                    vibrator.vibrate(pattern, 0);
                }
            }
        } catch (Exception ignored) {
        }
    }

    private void stopVibrating() {
        try {
            if (vibrator != null) {
                vibrator.cancel();
                vibrator = null;
            }
        } catch (Exception ignored) {
        }
    }

    private void stopAlarmAndService() {
        handler.removeCallbacks(autoStopRunnable);
        stopRinging();
        stopVibrating();
        try {
            NotificationManager manager = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
            if (manager != null) {
                manager.cancel(9001);
            }
        } catch (Exception ignored) {
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
            stopForeground(STOP_FOREGROUND_REMOVE);
        } else {
            stopForeground(true);
        }
        stopSelf();
    }

    private Notification buildAlarmNotification(int alarmId, String taskId, String taskTitle) {
        Intent fullScreenIntent = new Intent(this, TaskAlarmActivity.class);
        fullScreenIntent.putExtra(TaskAlarmReceiver.EXTRA_ALARM_ID, alarmId);
        fullScreenIntent.putExtra(TaskAlarmReceiver.EXTRA_TASK_ID, taskId);
        fullScreenIntent.putExtra(TaskAlarmReceiver.EXTRA_TASK_TITLE, taskTitle);
        fullScreenIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);

        PendingIntent fullScreenPendingIntent = PendingIntent.getActivity(
                this,
                alarmId,
                fullScreenIntent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        Intent stopIntent = new Intent(this, TaskAlarmService.class);
        stopIntent.setAction(ACTION_STOP);
        stopIntent.putExtra(TaskAlarmReceiver.EXTRA_TASK_ID, taskId);
        PendingIntent stopPending = PendingIntent.getService(
                this,
                alarmId + 1,
                stopIntent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        Intent completeIntent = new Intent(this, TaskAlarmService.class);
        completeIntent.setAction(ACTION_COMPLETE);
        completeIntent.putExtra(TaskAlarmReceiver.EXTRA_TASK_ID, taskId);
        PendingIntent completePending = PendingIntent.getService(
                this,
                alarmId + 2,
                completeIntent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        Intent snoozeIntent = new Intent(this, TaskAlarmService.class);
        snoozeIntent.setAction(ACTION_SNOOZE);
        snoozeIntent.putExtra(TaskAlarmReceiver.EXTRA_ALARM_ID, alarmId);
        snoozeIntent.putExtra(TaskAlarmReceiver.EXTRA_TASK_ID, taskId);
        snoozeIntent.putExtra(TaskAlarmReceiver.EXTRA_TASK_TITLE, taskTitle);
        PendingIntent snoozePending = PendingIntent.getService(
                this,
                alarmId + 3,
                snoozeIntent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        return new NotificationCompat.Builder(this, CHANNEL_ID)
                .setSmallIcon(R.drawable.ic_stat_tedlist)
                .setContentTitle("یادآور: " + taskTitle)
                .setContentText("زمان انجام این کار فرا رسیده است")
                .setPriority(NotificationCompat.PRIORITY_MAX)
                .setCategory(NotificationCompat.CATEGORY_ALARM)
                .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                .setOngoing(true)
                .setAutoCancel(false)
                .setContentIntent(fullScreenPendingIntent)
                .setFullScreenIntent(fullScreenPendingIntent, true)
                .addAction(0, "انجام شد ✓", completePending)
                .addAction(0, "۱۰ دقیقه بعد", snoozePending)
                .addAction(0, "قطع زنگ", stopPending)
                .build();
    }

    private void createAlarmChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationManager manager = getSystemService(NotificationManager.class);
            if (manager == null) return;
            NotificationChannel channel = new NotificationChannel(
                    CHANNEL_ID,
                    "زنگ یادآور کارها",
                    NotificationManager.IMPORTANCE_HIGH
            );
            channel.setDescription("پخش زنگ گوشی برای یادآورهای زمان‌دار تدلیست");
            channel.setSound(null, null); // Sound handled directly by MediaPlayer on USAGE_ALARM
            channel.enableVibration(false);
            channel.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            manager.createNotificationChannel(channel);
        }
    }

    public static void markTaskCompletedNative(Context context, String taskId) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS_COMPLETED, Context.MODE_PRIVATE);
        String existing = prefs.getString("completed_ids", "");
        if (!existing.contains(taskId)) {
            String next = existing.isEmpty() ? taskId : existing + "," + taskId;
            prefs.edit().putString("completed_ids", next).apply();
        }
    }

    public static void markTaskFiredNative(Context context, String taskId) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS_FIRED, Context.MODE_PRIVATE);
        String existing = prefs.getString("fired_ids", "");
        if (!existing.contains(taskId)) {
            String next = existing.isEmpty() ? taskId : existing + "," + taskId;
            prefs.edit().putString("fired_ids", next).apply();
        }
    }

    public static void scheduleSnooze(Context context, int alarmId, String taskId, String taskTitle) {
        AlarmManager alarmManager = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (alarmManager == null) return;

        Intent intent = new Intent(context, TaskAlarmReceiver.class);
        intent.putExtra(TaskAlarmReceiver.EXTRA_ALARM_ID, alarmId);
        intent.putExtra(TaskAlarmReceiver.EXTRA_TASK_ID, taskId);
        intent.putExtra(TaskAlarmReceiver.EXTRA_TASK_TITLE, taskTitle);

        PendingIntent pendingIntent = PendingIntent.getBroadcast(
                context,
                alarmId,
                intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        long triggerAt = System.currentTimeMillis() + 10 * 60 * 1000L;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            alarmManager.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAt, pendingIntent);
        } else {
            alarmManager.setExact(AlarmManager.RTC_WAKEUP, triggerAt, pendingIntent);
        }
    }

    @Override
    public void onDestroy() {
        handler.removeCallbacks(autoStopRunnable);
        stopRinging();
        stopVibrating();
        super.onDestroy();
    }

    @Nullable
    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}
