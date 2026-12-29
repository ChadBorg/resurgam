package org.resurgam.legion;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.os.BatteryManager;
import android.os.Handler;
import android.os.PowerManager;

import org.json.JSONObject;

/** What the device feels of the world around it, for the cave: how bright the room is, how warm it is itself, how full, whether it hangs on the charger, and whether the owner has it save the battery. Android tells it when it changes, and only while somebody looks. */
final class Room extends BroadcastReceiver implements SensorEventListener, PowerManager.OnThermalStatusChangedListener {
    interface Hears {
        void sense(JSONObject what);
    }

    private final Context app;
    private final Handler main;
    private final Hears hears;
    private boolean on;
    private float lux = -1;
    private int heat, percent = -1;
    private boolean plugged, saver;
    private String told = "";

    Room(Context app, Handler main, Hears hears) {
        this.app = app;
        this.main = main;
        this.hears = hears;
    }

    /** Only on the main thread. */
    void set(boolean yes) {
        if (yes == on) return;
        on = yes;
        SensorManager m = app.getSystemService(SensorManager.class);
        PowerManager p = app.getSystemService(PowerManager.class);
        if (yes) {
            told = "";
            lux = -1;
            Sensor light = m.getDefaultSensor(Sensor.TYPE_LIGHT);
            if (light != null) m.registerListener(this, light, 500000, main);
            saver = p.isPowerSaveMode();
            IntentFilter power = new IntentFilter(Intent.ACTION_BATTERY_CHANGED);
            power.addAction(PowerManager.ACTION_POWER_SAVE_MODE_CHANGED);
            app.registerReceiver(this, power, null, main);
            try {
                p.addThermalStatusListener(this);
            } catch (RuntimeException e) {          // a device that doesn't tell how warm it is
                heat = 0;
            }
        } else {
            m.unregisterListener(this);
            app.unregisterReceiver(this);
            try {
                p.removeThermalStatusListener(this);
            } catch (RuntimeException e) {
                // it never was there
            }
        }
    }

    private void tell() {
        if (!on) return;
        JSONObject now = Text.object("lux", lux < 0 ? null : (Object) Math.round(lux), "heat", heat, "battery", percent < 0 ? null : (Object) percent, "plugged", plugged, "saver", saver);
        if (now.toString().equals(told)) return;
        told = now.toString();
        hears.sense(now);
    }

    /** Only what an eye would notice: a third more or less. */
    @Override public void onSensorChanged(SensorEvent e) {
        float now = Math.max(0, e.values[0]);
        if (lux >= 0 && Math.abs(Math.log((now + 1) / (lux + 1))) < .3) return;
        lux = now;
        tell();
    }

    @Override public void onAccuracyChanged(Sensor s, int accuracy) { }

    @Override public void onThermalStatusChanged(int status) {
        heat = status;
        tell();
    }

    @Override public void onReceive(Context c, Intent i) {
        if (PowerManager.ACTION_POWER_SAVE_MODE_CHANGED.equals(i.getAction())) {
            saver = app.getSystemService(PowerManager.class).isPowerSaveMode();
            tell();
            return;
        }
        if (!Intent.ACTION_BATTERY_CHANGED.equals(i.getAction())) return;
        int all = i.getIntExtra(BatteryManager.EXTRA_SCALE, 0), have = i.getIntExtra(BatteryManager.EXTRA_LEVEL, -1);
        percent = all > 0 && have >= 0 ? have * 100 / all : -1;
        plugged = i.getIntExtra(BatteryManager.EXTRA_PLUGGED, 0) != 0;
        tell();
    }
}
