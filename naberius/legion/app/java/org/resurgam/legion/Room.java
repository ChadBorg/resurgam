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

/** What the device feels of the world around it, for the cave: how bright the room is, how warm it is itself, how full, whether it hangs on the charger and is really charged by it, and whether the owner has it save the battery. Android tells it when it changes, and only while somebody looks. The other devices want to know of the battery, too: that alone is heard as long as the line to the PC is open. */
final class Room extends BroadcastReceiver implements SensorEventListener, PowerManager.OnThermalStatusChangedListener {
    interface Hears {
        void sense(JSONObject what);

        /** Current has begun or ceased to go into the battery. */
        default void power() { }
    }

    private final Context app;
    private final Handler main;
    private final Hears hears;
    private boolean on, line, hangs;
    private float lux = -1;
    private int heat, percent = -1;
    private boolean plugged, saver;
    private volatile String charging;           // null: nobody has asked Android yet
    private volatile int status = -1;           // as Android says it, for dump()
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
            if (hangs) tell();                      // it's known already how the battery is
            hang();
            try {
                p.addThermalStatusListener(this);
            } catch (RuntimeException e) {          // a device that doesn't tell how warm it is
                heat = 0;
            }
        } else {
            m.unregisterListener(this);
            hang();
            try {
                p.removeThermalStatusListener(this);
            } catch (RuntimeException e) {
                // it never was there
            }
        }
    }

    /** Whether the battery is to be heard though nobody looks. Only on the main thread. */
    void line(boolean yes) {
        line = yes;
        hang();
    }

    /** One receiver for both. Android says at once how it stands, and then whenever it changes. */
    private void hang() {
        if ((on || line) == hangs) return;
        hangs = !hangs;
        if (hangs) {
            IntentFilter power = new IntentFilter(Intent.ACTION_BATTERY_CHANGED);
            power.addAction(PowerManager.ACTION_POWER_SAVE_MODE_CHANGED);
            app.registerReceiver(this, power, null, main);
        } else {
            app.unregisterReceiver(this);
            charging = null;
        }
    }

    /** "1": current goes into the battery. "0": it doesn't, on the charger or not: it's full, or something holds it back. "": Android doesn't know. null: nobody listens just now. From any thread. */
    String charging() {
        return charging;
    }

    /** The same out of what Android says. Being plugged in isn't enough for that, and isCharging() isn't either: it says yes to a full one, too. At 100 % it's only held there, whatever Android calls that. */
    static String charging(Intent i) {
        switch (i.getIntExtra(BatteryManager.EXTRA_STATUS, BatteryManager.BATTERY_STATUS_UNKNOWN)) {
            case BatteryManager.BATTERY_STATUS_CHARGING: return i.getIntExtra(BatteryManager.EXTRA_LEVEL, 0) < i.getIntExtra(BatteryManager.EXTRA_SCALE, 100) ? "1" : "0";
            case BatteryManager.BATTERY_STATUS_DISCHARGING:
            case BatteryManager.BATTERY_STATUS_NOT_CHARGING:
            case BatteryManager.BATTERY_STATUS_FULL: return "0";
            default: return "";
        }
    }

    String dump() {
        return "battery " + percent + " %, " + (plugged ? "plugged in" : "not plugged in") + ", status " + status;
    }

    private void tell() {
        if (!on) return;
        JSONObject now = Text.object("lux", lux < 0 ? null : (Object) Math.round(lux), "heat", heat, "battery", percent < 0 ? null : (Object) percent, "plugged", plugged, "charging", "1".equals(charging) ? Boolean.TRUE : "0".equals(charging) ? Boolean.FALSE : null, "saver", saver);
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
        status = i.getIntExtra(BatteryManager.EXTRA_STATUS, -1);
        String was = charging;
        charging = charging(i);
        tell();
        if (!charging.equals(was)) hears.power();
    }
}
