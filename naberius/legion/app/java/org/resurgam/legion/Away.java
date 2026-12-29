package org.resurgam.legion;

/** The PC can't be reached. why: unlinked, unknown, locked, tailscale, silent, stranger, clock, slow or stopped. */
final class Away extends Exception {
    final String why;

    Away(String why) {
        super(why, null, false, false);
        this.why = why;
    }

    /** For the owner. */
    static String words(String why) {
        switch (why) {
            case "asking": return "Calling the mother box ...";
            case "unlinked": return "This app isn't linked with the mother box.";
            case "unknown": return "The mother box doesn't know this app any more, or something else answers there. If it stays like this, ask for a new code on the PC.";
            case "locked": return "Android's key store doesn't answer right now. Try it again in a moment.";
            case "tailscale": return "Tailscale is off on this device.";
            case "stranger": return "Something answers there, but it isn't the mother box.";
            case "clock": return "The clocks here and on the mother box don't fit together.";
            case "slow": return "The mother box takes too long to answer.";
            case "stopped": return "That was stopped.";
            default: return "The mother box doesn't answer. It may be off or asleep.";
        }
    }
}
