package org.resurgam.legion;

import android.service.voice.VoiceInteractionService;

/**
 * Legion as Android's assistant, when the owner has chosen it: holding Home calls Held. Android keeps this one alive all the time, so it does nothing,
 * and has a small process of its own: the app itself isn't there while a game runs.
 */
public final class Hold extends VoiceInteractionService { }
