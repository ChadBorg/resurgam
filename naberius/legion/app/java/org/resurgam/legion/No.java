package org.resurgam.legion;

import org.json.JSONObject;

/** Refused: a number and a word for the program, a sentence for the owner. */
final class No extends Exception {
    final int status;
    final String what, words;
    final JSONObject all;

    No(int status, JSONObject all) {
        super(status + " " + all.optString("problem"), null, false, false);
        this.status = status;
        this.all = all;
        what = all.optString("problem");
        words = all.optString("words");
    }

    No(int status, String what, String words) {
        this(status, Text.object("problem", what, "words", words));
    }
}
