package com.tedlist.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

public class TaskAlarmReceiver extends BroadcastReceiver {

    public static final String EXTRA_ALARM_ID = "alarm_id";
    public static final String EXTRA_TASK_ID = "task_id";
    public static final String EXTRA_TASK_TITLE = "task_title";

    @Override
    public void onReceive(Context context, Intent intent) {
        int alarmId = intent.getIntExtra(EXTRA_ALARM_ID, 100001);
        String taskId = intent.getStringExtra(EXTRA_TASK_ID);
        String taskTitle = intent.getStringExtra(EXTRA_TASK_TITLE);

        if (taskTitle == null || taskTitle.isEmpty()) {
            taskTitle = "کار یادآوری‌شده";
        }

        Intent serviceIntent = new Intent(context, TaskAlarmService.class);
        serviceIntent.putExtra(EXTRA_ALARM_ID, alarmId);
        serviceIntent.putExtra(EXTRA_TASK_ID, taskId);
        serviceIntent.putExtra(EXTRA_TASK_TITLE, taskTitle);

        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                context.startForegroundService(serviceIntent);
            } else {
                context.startService(serviceIntent);
            }
        } catch (Exception ignored) {
            // Fallback if background start is restricted
        }
    }
}
