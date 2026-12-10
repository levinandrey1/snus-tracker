package ch.canless.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;
import android.widget.RemoteViews;
import org.json.JSONObject;

/** Widget: Krebs, Serie und gespartes Geld */
public class CanlessWidget extends AppWidgetProvider {
    static JSONObject data(Context c) {
        try { return new JSONObject(c.getSharedPreferences("canless_widget", Context.MODE_PRIVATE).getString("data", "{}")); }
        catch (Exception e) { return new JSONObject(); }
    }

    static PendingIntent open(Context c) {
        Intent i = new Intent(c, MainActivity.class).setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        return PendingIntent.getActivity(c, 0, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        JSONObject d = data(c);
        for (int id : ids) {
            RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_canless);
            v.setTextViewText(R.id.w_streak, String.valueOf(d.optInt("streak", 0)));
            v.setTextViewText(R.id.w_label, d.optString("lStreak", "Tage am Stück"));
            String saved = d.optString("saved", "");
            v.setTextViewText(R.id.w_saved, saved.isEmpty() ? "" : d.optString("lSaved", "Gespart") + ": " + saved);
            v.setOnClickPendingIntent(R.id.w_root, open(c));
            m.updateAppWidget(id, v);
        }
    }
}
