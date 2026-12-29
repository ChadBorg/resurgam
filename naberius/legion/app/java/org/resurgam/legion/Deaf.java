package org.resurgam.legion;

import android.content.Intent;
import android.os.RemoteException;
import android.speech.RecognitionService;
import android.speech.SpeechRecognizer;

/** Android takes nobody as assistant who doesn't name something that listens. This one never does: the app has no right to the microphone, and nobody can call it. */
public final class Deaf extends RecognitionService {
    @Override protected void onStartListening(Intent what, Callback who) {
        try {
            who.error(SpeechRecognizer.ERROR_CLIENT);
        } catch (RemoteException e) {
            // gone already
        }
    }

    @Override protected void onStopListening(Callback who) { }

    @Override protected void onCancel(Callback who) { }
}
