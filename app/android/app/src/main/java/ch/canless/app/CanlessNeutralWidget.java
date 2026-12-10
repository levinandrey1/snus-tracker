package ch.canless.app;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.widget.RemoteViews;
import org.json.JSONObject;

/** Neutrales Widget: nur Krebs und «Tag 12» */
public class CanlessNeutralWidget extends AppWidgetProvider {
    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        JSONObject d = CanlessWidget.data(c);
        for (int id : ids) {
            RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_neutral);
            v.setTextViewText(R.id.w_day, d.optString("lDay", "Tag 1"));
            v.setOnClickPendingIntent(R.id.w_root, CanlessWidget.open(c));
            m.updateAppWidget(id, v);
        }
    }
}
