package org.resurgam.legion;

import android.content.Context;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;

/** Whether what goes over the line now costs the owner's data: a phone's hotspot, a SIM card, or a Wi-Fi they have marked so. */
final class Cost {
    private Cost() { }

    @SuppressWarnings("deprecation")
    static boolean metered(Context c) {
        ConnectivityManager m = c.getSystemService(ConnectivityManager.class);
        if (m == null) return false;
        boolean any = false;
        try {
            for (Network n : m.getAllNetworks()) {      // Tailscale's own is one of them and doesn't say what it lies on, so the real ones are asked
                NetworkCapabilities can = m.getNetworkCapabilities(n);
                if (can == null || can.hasTransport(NetworkCapabilities.TRANSPORT_VPN) || !can.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)) continue;
                if (can.hasCapability(NetworkCapabilities.NET_CAPABILITY_NOT_METERED)) return false;       // Android takes the free one when there are two
                any = true;
            }
        } catch (RuntimeException e) {
            return false;                               // a device that doesn't want to say
        }
        return any;
    }
}
