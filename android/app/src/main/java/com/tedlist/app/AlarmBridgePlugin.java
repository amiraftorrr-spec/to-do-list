package com.tedlist.app;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

@CapacitorPlugin(name = "AlarmBridge")
public class AlarmBridgePlugin extends Plugin {

    private static final String PREFS_SCHEDULED = "tedlist_scheduled_alarms_prefs";

    @PluginMethod
    public void scheduleAlarms(PluginCall call) {
        Context context = getContext();
        AlarmManager alarmManager = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (alarmManager == null) {
            call.resolve();
            return;
        }

        // Cancel previously scheduled alarms first
        cancelAllStoredAlarms(context, alarmManager);

        JSArray alarms = call.getArray("alarms");
        if (alarms == null) {
            call.resolve();
            return;
        }

        SharedPreferences prefs = context.getSharedPreferences(PREFS_SCHEDULED, Context.MODE_PRIVATE);
        JSONArray storedIds = new JSONArray();

        for (int i = 0; i < alarms.length(); i++) {
            try {
                JSONObject item = alarms.getJSONObject(i);
                int id = item.getInt("id");
                String taskId = item.optString("taskId", "");
                String title = item.optString("title", "کار یادآوری‌شده");
                long triggerAtMs = item.getLong("triggerAtMs");

                if (triggerAtMs <= System.currentTimeMillis()) continue;

                Intent intent = new Intent(context, TaskAlarmReceiver.class);
                intent.putExtra(TaskAlarmReceiver.EXTRA_ALARM_ID, id);
                intent.putExtra(TaskAlarmReceiver.EXTRA_TASK_ID, taskId);
                intent.putExtra(TaskAlarmReceiver.EXTRA_TASK_TITLE, title);

                PendingIntent pendingIntent = PendingIntent.getBroadcast(
                        context,
                        id,
                        intent,
                        PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
                );

                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                    if (alarmManager.canScheduleExactAlarms()) {
                        alarmManager.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAtMs, pendingIntent);
                    } else {
                        alarmManager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAtMs, pendingIntent);
                    }
                } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    alarmManager.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAtMs, pendingIntent);
                } else {
                    alarmManager.setExact(AlarmManager.RTC_WAKEUP, triggerAtMs, pendingIntent);
                }

                storedIds.put(id);
            } catch (JSONException ignored) {
            }
        }

        prefs.edit().putString("ids", storedIds.toString()).apply();
        call.resolve();
    }

    @PluginMethod
    public void consumeCompletedTaskIds(PluginCall call) {
        Context context = getContext();
        SharedPreferences prefs = context.getSharedPreferences(TaskAlarmService.PREFS_COMPLETED, Context.MODE_PRIVATE);
        String raw = prefs.getString("completed_ids", "");
        JSArray ids = new JSArray();
        if (raw != null && !raw.isEmpty()) {
            for (String part : raw.split(",")) {
                if (!part.trim().isEmpty()) {
                    ids.put(part.trim());
                }
            }
            prefs.edit().remove("completed_ids").apply();
        }
        JSObject ret = new JSObject();
        ret.put("ids", ids);
        call.resolve(ret);
    }

    @PluginMethod
    public void consumeFiredTaskIds(PluginCall call) {
        Context context = getContext();
        SharedPreferences prefs = context.getSharedPreferences(TaskAlarmService.PREFS_FIRED, Context.MODE_PRIVATE);
        String raw = prefs.getString("fired_ids", "");
        JSArray ids = new JSArray();
        if (raw != null && !raw.isEmpty()) {
            for (String part : raw.split(",")) {
                if (!part.trim().isEmpty()) {
                    ids.put(part.trim());
                }
            }
            prefs.edit().remove("fired_ids").apply();
        }
        JSObject ret = new JSObject();
        ret.put("ids", ids);
        call.resolve(ret);
    }

    private void cancelAllStoredAlarms(Context context, AlarmManager alarmManager) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS_SCHEDULED, Context.MODE_PRIVATE);
        String raw = prefs.getString("ids", "[]");
        try {
            JSONArray arr = new JSONArray(raw);
            for (int i = 0; i < arr.length(); i++) {
                int id = arr.getInt(i);
                Intent intent = new Intent(context, TaskAlarmReceiver.class);
                PendingIntent pi = PendingIntent.getBroadcast(
                        context,
                        id,
                        intent,
                        PendingIntent.FLAG_NO_CREATE | PendingIntent.FLAG_IMMUTABLE
                );
                if (pi != null) {
                    alarmManager.cancel(pi);
                    pi.cancel();
                }
            }
        } catch (JSONException ignored) {
        }
        prefs.edit().putString("ids", "[]").apply();
    }
}
