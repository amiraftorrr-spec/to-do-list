package com.tedlist.app;

import android.app.Activity;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.TextView;

public class TaskAlarmActivity extends Activity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
            setShowWhenLocked(true);
            setTurnScreenOn(true);
        } else {
            getWindow().addFlags(
                    WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED
                            | WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON
                            | WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON
            );
        }

        setContentView(R.layout.activity_task_alarm);

        int alarmId = getIntent().getIntExtra(TaskAlarmReceiver.EXTRA_ALARM_ID, 100001);
        String taskId = getIntent().getStringExtra(TaskAlarmReceiver.EXTRA_TASK_ID);
        String taskTitle = getIntent().getStringExtra(TaskAlarmReceiver.EXTRA_TASK_TITLE);
        if (taskTitle == null || taskTitle.isEmpty()) {
            taskTitle = "کار یادآوری‌شده";
        }

        TextView titleView = findViewById(R.id.alarm_task_title);
        titleView.setText("یادآور: " + taskTitle);

        Button btnComplete = findViewById(R.id.btn_alarm_complete);
        Button btnSnooze = findViewById(R.id.btn_alarm_snooze);
        Button btnStop = findViewById(R.id.btn_alarm_stop);

        btnComplete.setOnClickListener(v -> {
            if (taskId != null && !taskId.isEmpty()) {
                TaskAlarmService.markTaskCompletedNative(this, taskId);
                TaskAlarmService.markTaskFiredNative(this, taskId);
            }
            stopAlarmService(taskId);
            finish();
        });

        String finalTitle = taskTitle;
        btnSnooze.setOnClickListener(v -> {
            TaskAlarmService.scheduleSnooze(this, alarmId, taskId, finalTitle);
            stopAlarmService(null);
            finish();
        });

        btnStop.setOnClickListener(v -> {
            if (taskId != null && !taskId.isEmpty()) {
                TaskAlarmService.markTaskFiredNative(this, taskId);
            }
            stopAlarmService(taskId);
            finish();
        });
    }

    private void stopAlarmService(String taskId) {
        Intent stopIntent = new Intent(this, TaskAlarmService.class);
        stopIntent.setAction(TaskAlarmService.ACTION_STOP);
        if (taskId != null) {
            stopIntent.putExtra(TaskAlarmReceiver.EXTRA_TASK_ID, taskId);
        }
        startService(stopIntent);
    }
}
