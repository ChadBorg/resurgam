package org.resurgam.legion;

import android.os.Build;
import android.os.VibrationEffect;
import android.os.VibrationEffect.Composition;
import android.os.Vibrator;

/** What happens in the cave, in the hand. With the fine means of a good motor where there is one, else with a few pulses. */
final class Feel {
    static VibrationEffect like(String what, Vibrator v) {
        if (what.equals("tap")) return VibrationEffect.createPredefined(VibrationEffect.EFFECT_CLICK);
        if (Build.VERSION.SDK_INT >= 31 && v.areAllPrimitivesSupported(Composition.PRIMITIVE_THUD, Composition.PRIMITIVE_CLICK, Composition.PRIMITIVE_TICK, Composition.PRIMITIVE_LOW_TICK, Composition.PRIMITIVE_SPIN)) {
            Composition c = VibrationEffect.startComposition();
            switch (what) {
                case "thud": return c.addPrimitive(Composition.PRIMITIVE_THUD, 1).addPrimitive(Composition.PRIMITIVE_LOW_TICK, .3f, 60).compose();
                case "stamp": return c.addPrimitive(Composition.PRIMITIVE_LOW_TICK, .5f).addPrimitive(Composition.PRIMITIVE_THUD, .7f, 40).addPrimitive(Composition.PRIMITIVE_CLICK, .3f, 90).compose();
                case "tear": return c.addPrimitive(Composition.PRIMITIVE_TICK, .4f).addPrimitive(Composition.PRIMITIVE_TICK, .7f, 20).addPrimitive(Composition.PRIMITIVE_SPIN, .8f, 10).addPrimitive(Composition.PRIMITIVE_CLICK, .9f).compose();
                case "pulse": return c.addPrimitive(Composition.PRIMITIVE_LOW_TICK, .6f).addPrimitive(Composition.PRIMITIVE_LOW_TICK, .35f, 110).compose();
                default:
                    c.addPrimitive(Composition.PRIMITIVE_TICK, .3f);
                    for (int i = 0; i < 5; i++) c.addPrimitive(Composition.PRIMITIVE_TICK, .1f + .4f * (float) Math.random(), 20 + (int) (Math.random() * 90));
                    return c.compose();
            }
        }
        switch (what) {
            case "thud": return VibrationEffect.createWaveform(new long[] {0, 35, 30, 20}, new int[] {0, 255, 0, 60}, -1);
            case "stamp": return VibrationEffect.createWaveform(new long[] {0, 12, 40, 30}, new int[] {0, 90, 0, 210}, -1);
            case "tear": return VibrationEffect.createWaveform(new long[] {0, 10, 15, 12, 10, 60, 5, 15}, new int[] {0, 80, 0, 130, 0, 170, 0, 255}, -1);
            case "pulse": return VibrationEffect.createWaveform(new long[] {0, 14, 110, 10}, new int[] {0, 90, 0, 50}, -1);
            default: return VibrationEffect.createWaveform(new long[] {0, 6, 50, 5, 30, 7, 80, 5}, new int[] {0, 70, 0, 110, 0, 60, 0, 90}, -1);
        }
    }

    private Feel() { }
}
