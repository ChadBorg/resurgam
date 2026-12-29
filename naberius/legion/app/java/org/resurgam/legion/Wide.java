package org.resurgam.legion;

import android.graphics.Point;
import android.view.Display;
import android.view.Surface;

/**
 * How big a screen really is. Display.getRealSize() doesn't say that in a service: there Android answers with the size of the screen the app's own page is on
 * right now, whichever screen was asked about. So the upper one looked as small as the lower one while Legion was open down there.
 */
final class Wide {
    private Wide() { }

    /** As it is held now. Nothing (0, 0) when Android doesn't know the screen. */
    static Point of(Display d) {
        Point p = new Point();
        if (d == null) return p;
        Display.Mode m = d.getMode();
        p.set(m.getPhysicalWidth(), m.getPhysicalHeight());
        if (p.x <= 0 || p.y <= 0) d.getRealSize(p);
        else if (d.getRotation() == Surface.ROTATION_90 || d.getRotation() == Surface.ROTATION_270) p.set(p.y, p.x);
        return p;
    }
}
