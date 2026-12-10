package ch.canless.app;

import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Speichert die Widget-Daten (Serie, gespart, Tag) und aktualisiert die Widgets. */
@CapacitorPlugin(name = "CanlessWidget")
public class CanlessWidgetPlugin extends Plugin {
    @PluginMethod
    public void setData(PluginCall call) {
        Context c = getContext();
        c.getSharedPreferences("canless_widget", Context.MODE_PRIVATE).edit().putString("data", call.getData().toString()).apply();
        update(c, CanlessWidget.class);
        update(c, CanlessNeutralWidget.class);
        call.resolve();
    }

    static void update(Context c, Class<?> cls) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        int[] ids = m.getAppWidgetIds(new ComponentName(c, cls));
        if (ids.length == 0) return;
        Intent i = new Intent(c, cls).setAction(AppWidgetManager.ACTION_APPWIDGET_UPDATE).putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, ids);
        c.sendBroadcast(i);
    }
}
