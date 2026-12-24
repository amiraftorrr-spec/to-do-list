package com.tedlist.app;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.Typeface;
import android.text.Layout;
import android.text.StaticLayout;
import android.text.TextPaint;
import androidx.core.content.res.ResourcesCompat;

public class FontBitmapHelper {

    private static Typeface sRegular;
    private static Typeface sMedium;
    private static Typeface sBold;

    public static synchronized Typeface getShabnam(Context context, int weight) {
        try {
            if (weight >= 700) {
                if (sBold == null) {
                    sBold = ResourcesCompat.getFont(context, R.font.shabnam_bold);
                }
                return sBold != null ? sBold : Typeface.DEFAULT_BOLD;
            } else if (weight >= 500) {
                if (sMedium == null) {
                    sMedium = ResourcesCompat.getFont(context, R.font.shabnam_medium);
                }
                return sMedium != null ? sMedium : Typeface.DEFAULT;
            } else {
                if (sRegular == null) {
                    sRegular = ResourcesCompat.getFont(context, R.font.shabnam);
                }
                return sRegular != null ? sRegular : Typeface.DEFAULT;
            }
        } catch (Exception e) {
            return weight >= 700 ? Typeface.DEFAULT_BOLD : Typeface.DEFAULT;
        }
    }

    public static String toPersianDigits(String text) {
        if (text == null) return "";
        char[] faDigits = {'۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'};
        StringBuilder sb = new StringBuilder();
        for (char c : text.toCharArray()) {
            if (c >= '0' && c <= '9') {
                sb.append(faDigits[c - '0']);
            } else {
                sb.append(c);
            }
        }
        return sb.toString();
    }

    public static String getTodayPersianDate() {
        java.util.Calendar cal = java.util.Calendar.getInstance();
        int gy = cal.get(java.util.Calendar.YEAR);
        int gm = cal.get(java.util.Calendar.MONTH) + 1;
        int gd = cal.get(java.util.Calendar.DAY_OF_MONTH);
        int dow = cal.get(java.util.Calendar.DAY_OF_WEEK);

        String[] weekdays = {
            "",
            "یکشنبه",
            "دوشنبه",
            "سه‌شنبه",
            "چهارشنبه",
            "پنج‌شنبه",
            "جمعه",
            "شنبه"
        };
        String weekday = (dow >= 1 && dow <= 7) ? weekdays[dow] : "";

        int[] g_d_m = {0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334};
        int gy2 = (gm > 2) ? (gy + 1) : gy;
        int days = 355666 + (365 * gy) + ((gy2 + 3) / 4) - ((gy2 + 99) / 100) + ((gy2 + 399) / 400) + gd + g_d_m[gm - 1];
        int jy = -1595 + (33 * (days / 12053));
        days %= 12053;
        jy += 4 * (days / 1461);
        days %= 1461;
        if (days > 365) {
            jy += (days - 1) / 365;
            days = (days - 1) % 365;
        }
        int jm = (days < 186) ? 1 + (days / 31) : 7 + ((days - 186) / 30);
        int jd = 1 + ((days < 186) ? (days % 31) : ((days - 186) % 30));

        String[] months = {
            "", "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
            "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"
        };
        String monthName = (jm >= 1 && jm <= 12) ? months[jm] : "";
        return toPersianDigits(weekday + " " + jd + " " + monthName);
    }

    public static Bitmap renderText(
            Context context,
            String text,
            float textSizeSp,
            int textColor,
            int weight,
            int maxWidthPx,
            boolean isCenter
    ) {
        if (text == null || text.trim().isEmpty()) {
            return Bitmap.createBitmap(1, 1, Bitmap.Config.ARGB_8888);
        }

        String persianText = toPersianDigits(text);
        TextPaint paint = new TextPaint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        paint.setTypeface(getShabnam(context, weight));
        paint.setColor(textColor);
        float scaledDensity = context.getResources().getDisplayMetrics().scaledDensity;
        paint.setTextSize(textSizeSp * scaledDensity);

        int maxPx = maxWidthPx > 0 ? maxWidthPx : (int) (350 * scaledDensity);
        float measuredWidth = paint.measureText(persianText);
        int targetWidth = Math.min((int) Math.ceil(measuredWidth) + 8, maxPx);
        if (targetWidth <= 0) targetWidth = 1;

        StaticLayout.Builder builder = StaticLayout.Builder.obtain(
                persianText,
                0,
                persianText.length(),
                paint,
                targetWidth
        )
        .setAlignment(isCenter ? Layout.Alignment.ALIGN_CENTER : Layout.Alignment.ALIGN_NORMAL)
        .setMaxLines(1)
        .setEllipsize(android.text.TextUtils.TruncateAt.END);

        StaticLayout layout = builder.build();
        int height = Math.max(layout.getHeight(), 1);

        Bitmap bitmap = Bitmap.createBitmap(targetWidth, height, Bitmap.Config.ARGB_8888);
        Canvas canvas = new Canvas(bitmap);
        layout.draw(canvas);

        return bitmap;
    }
}
