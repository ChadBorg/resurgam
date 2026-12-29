package org.resurgam.legion;

import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;

/** Android wakes this a few minutes after the app was left: if nobody has come back, a new version that waits goes in. */
public final class Quiet extends JobService {
    private static final int NUMBER = 1;
    private static final long WAIT = 5 * 60 * 1000;

    static void ask(Context c) {
        c.getSystemService(JobScheduler.class).schedule(new JobInfo.Builder(NUMBER, new ComponentName(c, Quiet.class)).setMinimumLatency(WAIT).build());
    }

    @Override public boolean onStartJob(JobParameters p) {
        Shell shell = ((App) getApplication()).droid().shell;
        shell.hands.execute(() -> {
            shell.fresh.quiet();
            jobFinished(p, false);
        });
        return true;
    }

    @Override public boolean onStopJob(JobParameters p) {
        return false;
    }
}
