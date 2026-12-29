package org.resurgam.legion;

import android.content.res.AssetFileDescriptor;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.graphics.Point;
import android.net.Uri;
import android.os.Bundle;
import android.os.CancellationSignal;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.ParcelFileDescriptor;
import android.os.ProxyFileDescriptorCallback;
import android.os.storage.StorageManager;
import android.provider.DocumentsContract;
import android.provider.DocumentsContract.Document;
import android.provider.DocumentsContract.Root;
import android.provider.DocumentsProvider;
import android.system.ErrnoException;
import android.system.OsConstants;

import java.io.FileNotFoundException;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.HashSet;
import java.util.Set;
import java.util.concurrent.atomic.AtomicInteger;

import org.json.JSONArray;
import org.json.JSONObject;

/**
 * The PC and the Go as drives in Android's own "open a file", for every app. Only Android itself may ask here (the manifest), an app gets
 * what the owner picked there and nothing else, only to read it, and only while this app is linked. Nothing is copied: a file is read
 * piece by piece while it is open.
 */
public final class Drives extends DocumentsProvider {
    static final String NAME = "org.resurgam.legion.drives";
    private static final String[] ROOT = {Root.COLUMN_ROOT_ID, Root.COLUMN_DOCUMENT_ID, Root.COLUMN_TITLE, Root.COLUMN_SUMMARY, Root.COLUMN_ICON, Root.COLUMN_FLAGS};
    private static final String[] ITEM = {Document.COLUMN_DOCUMENT_ID, Document.COLUMN_DISPLAY_NAME, Document.COLUMN_MIME_TYPE, Document.COLUMN_SIZE, Document.COLUMN_LAST_MODIFIED, Document.COLUMN_FLAGS};
    private static final int MANY = 20000, FILES = 64;
    private static final int BLOCKS_TREE = 1 << 15;     // Document.FLAG_DIR_BLOCKS_OPEN_DOCUMENT_TREE, from Android 11 on: "Use this folder" isn't offered there
    private static final AtomicInteger open = new AtomicInteger();

    static void changed(App app) {
        app.getContentResolver().notifyChange(DocumentsContract.buildRootsUri(NAME), null);
    }

    private Droid droid() {
        return ((App) getContext().getApplicationContext()).droid();
    }

    /** What an id means, or it doesn't exist. */
    private String place(String id) throws FileNotFoundException {
        String where = droid().shell.drives() && id != null ? Far.place(id, droid().kept("mark")) : null;
        if (where == null) throw new FileNotFoundException("That isn't there any more.");
        return where;
    }

    @Override public boolean onCreate() {
        return true;
    }

    @Override public Cursor queryRoots(String[] want) {
        MatrixCursor c = new MatrixCursor(want == null ? ROOT : want);
        String mark = droid().kept("mark");
        if (droid().shell.drives() && !mark.isEmpty()) for (String head : new String[] {"box", "go"})
            c.newRow().add(Root.COLUMN_ROOT_ID, head).add(Root.COLUMN_DOCUMENT_ID, mark + "/" + head + ":").add(Root.COLUMN_TITLE, title(head)).add(Root.COLUMN_SUMMARY, "Legion")
                    .add(Root.COLUMN_ICON, R.drawable.small).add(Root.COLUMN_FLAGS, Root.FLAG_SUPPORTS_IS_CHILD);
        c.setNotificationUri(getContext().getContentResolver(), DocumentsContract.buildRootsUri(NAME));
        return c;
    }

    private String title(String head) {
        return getContext().getString(head.equals("box") ? R.string.box : R.string.go);
    }

    private void row(MatrixCursor c, String where, JSONObject o) {
        String name = Text.line(o.optString("show").isEmpty() ? o.optString("name") : o.optString("show")), kind = o.optString("kind");
        boolean folder = kind.equals("folder") || kind.equals("disk");
        MatrixCursor.RowBuilder r = c.newRow().add(Document.COLUMN_DOCUMENT_ID, droid().kept("mark") + "/" + where).add(Document.COLUMN_DISPLAY_NAME, name)
                .add(Document.COLUMN_MIME_TYPE, folder ? Document.MIME_TYPE_DIR : Give.type(name)).add(Document.COLUMN_FLAGS, Far.whole(where) ? BLOCKS_TREE : kind.equals("picture") && !o.optBoolean("cloud") ? Document.FLAG_SUPPORTS_THUMBNAIL : 0);
        if (!folder) r.add(Document.COLUMN_SIZE, o.optLong("size"));
        if (o.optLong("time") > 0) r.add(Document.COLUMN_LAST_MODIFIED, o.optLong("time") * 1000);
    }

    @Override public Cursor queryDocument(String id, String[] want) throws FileNotFoundException {
        String where = place(id);
        MatrixCursor c = new MatrixCursor(want == null ? ITEM : want, 1);
        if (where.endsWith(":")) {
            row(c, where, Text.object("name", title(where.substring(0, where.length() - 1)), "kind", "folder"));
            return c;
        }
        JSONObject o = droid().shell.look("/look/about?at=" + Text.encode(where), 5);
        if (o.optInt("status") != 200) throw new FileNotFoundException(o.optString("words"));
        row(c, where, o);
        return c;
    }

    @Override public Cursor queryChildDocuments(String parent, String[] want, String order) throws FileNotFoundException {
        String where = place(parent), base = where.endsWith(":") ? where + "/" : where;
        MatrixCursor c = new MatrixCursor(want == null ? ITEM : want);
        c.setNotificationUri(getContext().getContentResolver(), DocumentsContract.buildChildDocumentsUri(NAME, parent));
        Set<String> had = new HashSet<>();
        for (int first = 0; first < MANY; ) {
            JSONObject o = droid().shell.look("/look/list?at=" + Text.encode(base) + "&first=" + first + "&most=1000", 5);
            if (o.optInt("status") != 200) {            // a sentence in Android's own window, not an empty folder
                Bundle b = new Bundle();
                b.putString(DocumentsContract.EXTRA_ERROR, o.optString("words").isEmpty() ? "That didn't work." : o.optString("words"));
                c.setExtras(b);
                break;
            }
            for (String extra : new String[] {"quick", "disks", "items"}) {
                JSONArray all = Text.list(o, extra);
                for (int i = 0; i < all.length(); i++) {
                    JSONObject one = all.optJSONObject(i);
                    if (one == null) continue;
                    String at = extra.equals("items") ? base + (base.endsWith("/") ? "" : "/") + one.optString("name") : one.optString("at");
                    if (Far.place("x/" + at, "x") != null && Far.inside(where, at) && had.add(at)) row(c, at, one);
                }
            }
            int got = Text.list(o, "items").length();
            first += got;
            if (got == 0 || first >= o.optInt("total")) break;
        }
        return c;
    }

    /** Android asks this before an app that got one folder may read something by its name. A whole device or disk is never given that way. */
    @Override public boolean isChildDocument(String parent, String id) {
        try {
            String folder = place(parent);
            return !Far.whole(folder) && Far.inside(folder, place(id));     // also where Android is too old for the flag
        } catch (FileNotFoundException e) {
            return false;
        }
    }

    @Override public String getDocumentType(String id) throws FileNotFoundException {
        try (Cursor c = queryDocument(id, new String[] {Document.COLUMN_MIME_TYPE})) {
            c.moveToFirst();
            return c.getString(0);
        }
    }

    /** An open file, for Android: it asks here for every piece that somebody reads. */
    static final class Reader extends ProxyFileDescriptorCallback {
        private final Far far;
        private final Runnable over;

        Reader(Far far, Runnable over) {
            this.far = far;
            this.over = over;
        }

        @Override public long onGetSize() {
            return far.size;
        }

        @Override public int onRead(long at, int size, byte[] into) throws ErrnoException {
            try {
                return far.read(at, into, size);
            } catch (Away | No | RuntimeException e) {
                throw new ErrnoException("read", OsConstants.EIO);
            }
        }

        @Override public void onRelease() {
            far.close();
            over.run();
        }
    }

    @Override public ParcelFileDescriptor openDocument(String id, String mode, CancellationSignal stop) throws FileNotFoundException {
        String where = place(id);
        if (!mode.equals("r")) throw new FileNotFoundException("Files on other devices can only be read from here.");
        if (open.incrementAndGet() > FILES) {
            open.decrementAndGet();
            throw new FileNotFoundException("Too many files are open.");
        }
        Droid d = droid();
        HandlerThread hand = new HandlerThread("legion-far");
        AtomicInteger once = new AtomicInteger();
        Runnable over = () -> {
            if (once.getAndIncrement() > 0) return;
            open.decrementAndGet();
            d.reading(-1, "");
            hand.quitSafely();
        };
        d.reading(1, Text.line(where.substring(where.lastIndexOf('/') + 1)));
        try {
            Far far = d.shell.far(where);
            hand.start();
            return getContext().getSystemService(StorageManager.class).openProxyFileDescriptor(ParcelFileDescriptor.MODE_READ_ONLY, new Reader(far, over), new Handler(hand.getLooper()));
        } catch (Away e) {
            over.run();
            throw new FileNotFoundException(Away.words(e.why));
        } catch (No e) {
            over.run();
            throw new FileNotFoundException(e.words);
        } catch (IOException | RuntimeException e) {
            over.run();
            throw new FileNotFoundException("That didn't work.");
        }
    }

    @Override public AssetFileDescriptor openDocumentThumbnail(String id, Point size, CancellationSignal stop) throws FileNotFoundException {
        String where = place(id);
        Files.Answer a = droid().shell.files.answer("GET", Files.FILES + "/small?w=" + Text.encode(where), null);
        if (a.status != 200) throw new FileNotFoundException();
        try {
            final ParcelFileDescriptor[] pipe = ParcelFileDescriptor.createReliablePipe();
            droid().shell.hands.execute(() -> {
                try (InputStream in = a.body; OutputStream out = new ParcelFileDescriptor.AutoCloseOutputStream(pipe[1])) {
                    byte[] b = new byte[16384];
                    for (int n; (n = in.read(b)) > 0; ) out.write(b, 0, n);
                } catch (IOException e) {
                    // whoever wanted it has gone
                }
            });
            return new AssetFileDescriptor(pipe[0], 0, AssetFileDescriptor.UNKNOWN_LENGTH);
        } catch (IOException e) {
            throw new FileNotFoundException();
        }
    }
}
