package org.resurgam.legion;

import android.content.ContentResolver;
import android.content.ContentUris;
import android.content.ContentValues;
import android.content.Context;
import android.content.SharedPreferences;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.ParcelFileDescriptor;
import android.os.StatFs;
import android.provider.MediaStore;
import android.system.ErrnoException;
import android.system.Os;
import android.system.OsConstants;
import android.system.StructStat;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Where files land here: Download/Legion, through Android's own store of files, which needs no right to look at anything else. And a hidden
 * folder for what is only opened once. A file has a name for the program: "content://..." or "open/number/name".
 */
final class Store {
    private static final String FOLDER = "Download/Legion/", WORK = FOLDER + "Workshop/";        // the second one: what a Claude sent for its work
    private static final Uri ALL = MediaStore.Downloads.EXTERNAL_CONTENT_URI;
    private static final String HALF = MediaStore.MediaColumns.IS_PENDING + "=1";
    private static final long KEEP = 24 * 3600 * 1000L;
    private final Context app;
    private final Halves halves;
    private final Set<String> now = ConcurrentHashMap.newKeySet();      // begun since the start
    private final long begun = System.currentTimeMillis();

    Store(Context app) {
        this.app = app;
        SharedPreferences p = app.getSharedPreferences("halves", Context.MODE_PRIVATE);     // on its own, so unlinking doesn't forget what lies half here
        halves = new Halves(() -> p.getString("refs", ""), s -> p.edit().putString("refs", s).apply());
    }

    private ContentResolver files() {
        return app.getContentResolver();
    }

    private static boolean hidden(String ref) {
        return ref.startsWith("open/");
    }

    private File file(String ref) throws IOException {
        File f = Give.file(app.getCacheDir(), ref.substring(5));
        if (f == null) throw new IOException("name");
        return f;
    }

    long free(boolean hidden) {
        try {
            return new StatFs((hidden ? app.getCacheDir() : Environment.getExternalStorageDirectory()).getPath()).getAvailableBytes();
        } catch (IllegalArgumentException e) {
            return 0;
        }
    }

    String begin(String name, boolean hidden, boolean work) throws IOException {
        if (hidden) {
            String ref = "open/" + Text.number(16) + "/" + name;
            File f = file(ref);
            if (!f.getParentFile().mkdirs() || !f.createNewFile()) throw new IOException("folder");
            return ref;
        }
        ContentValues v = new ContentValues();
        v.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
        if (work) unseen();
        v.put(MediaStore.MediaColumns.RELATIVE_PATH, work ? WORK : FOLDER);
        v.put(MediaStore.MediaColumns.IS_PENDING, 1);
        try {
            Uri u = files().insert(ALL, v);
            if (u == null) throw new IOException("store");
            u = ContentUris.withAppendedId(ALL, ContentUris.parseId(u));        // in a folder the gallery leaves out Android gives it another address, and sweep() asks for this one
            now.add(u.toString());
            halves.add(u.toString());
            return u.toString();
        } catch (IllegalStateException | IllegalArgumentException | SecurityException e) {
            throw new IOException(e.getClass().getSimpleName());
        }
    }

    /** The gallery leaves out a folder with a file of this name in it. The folder first: whatever comes later is never seen there, not even for a moment. */
    @SuppressWarnings("deprecation")
    private static void unseen() {
        File folder = new File(Environment.getExternalStorageDirectory(), WORK);
        try {
            if (folder.isDirectory() || folder.mkdirs()) new File(folder, ".nomedia").createNewFile();
        } catch (IOException | SecurityException e) {
            // then the pictures among them are to be seen there. Better than none
        }
    }

    long have(String ref) {
        try {
            if (hidden(ref)) return file(ref).isFile() ? file(ref).length() : -1;
            try (ParcelFileDescriptor d = files().openFileDescriptor(Uri.parse(ref), "r")) {
                return d == null ? -1 : d.getStatSize();
            }
        } catch (IOException | RuntimeException e) {
            return -1;
        }
    }

    OutputStream append(String ref) throws IOException {
        if (hidden(ref)) return new FileOutputStream(file(ref), true);
        try {
            OutputStream out = files().openOutputStream(Uri.parse(ref), "wa");
            if (out == null) throw new IOException("store");
            return out;
        } catch (RuntimeException e) {
            throw new IOException(e.getClass().getSimpleName());
        }
    }

    /** When it was written last and how long it is, if there is a file behind it. */
    static String version(InputStream in) {
        if (!(in instanceof FileInputStream)) return "";
        try {
            StructStat s = Os.fstat(((FileInputStream) in).getFD());
            return OsConstants.S_ISREG(s.st_mode) ? s.st_mtim.tv_sec + "." + s.st_mtim.tv_nsec + "-" + s.st_size : "";
        } catch (ErrnoException | IOException e) {
            return "";
        }
    }

    InputStream open(String ref) throws IOException {
        if (hidden(ref)) return new FileInputStream(file(ref));
        try {
            InputStream in = files().openInputStream(Uri.parse(ref));
            if (in == null) throw new IOException("store");
            return in;
        } catch (RuntimeException e) {
            throw new IOException(e.getClass().getSimpleName());
        }
    }

    /** Now others can see it. The store itself finds a free name, so nothing is overwritten; this gives the one it got. */
    String finish(String ref, String name, long time) throws IOException {
        if (hidden(ref)) return file(ref).getName();
        Uri u = Uri.parse(ref);
        if (time > 0) date(u, time);
        for (int n = 1; ; n++) {
            ContentValues v = new ContentValues();
            v.put(MediaStore.MediaColumns.IS_PENDING, 0);
            if (n > 1) v.put(MediaStore.MediaColumns.DISPLAY_NAME, Text.again(name, n));
            try {
                if (files().update(u, v, null, null) < 1) throw new IOException("store");
                break;
            } catch (RuntimeException e) {              // the name is taken by somebody else's file
                if (n > 30) throw new IOException(e.getClass().getSimpleName());
            }
        }
        halves.take(ref);
        try (Cursor c = files().query(u, new String[] {MediaStore.MediaColumns.DISPLAY_NAME}, null, null, null)) {
            return c != null && c.moveToFirst() && !c.isNull(0) ? c.getString(0) : name;
        } catch (RuntimeException e) {
            return name;
        }
    }

    /** The file's own date, or a photo from years ago would be from today. Before it can be seen, since Android reads the date just then. Where that isn't allowed it stays as it is. */
    private void date(Uri u, long time) {
        try (Cursor c = files().query(u, new String[] {MediaStore.MediaColumns.DATA}, null, null, null)) {
            if (c != null && c.moveToFirst() && !c.isNull(0)) new File(c.getString(0)).setLastModified(time);
        } catch (RuntimeException e) {
            // then it is from today
        }
    }

    /** Only what was begun here and is still a half, as Android sees it, too. Anything else stays, whoever asks: better a half too many than somebody's own file gone. */
    void drop(String ref) {
        try {
            if (ref.isEmpty()) return;
            if (hidden(ref)) {
                File f = file(ref);
                if (f.delete()) f.getParentFile().delete();
            } else if (halves.take(ref)) files().delete(Uri.parse(ref), HALF, null);
        } catch (IOException | RuntimeException e) {
            // it's gone already
        }
    }

    /** At the start: halves that nobody goes on with, and what was opened long ago. */
    void sweep(Set<String> keep) {
        String own = MediaStore.MediaColumns.RELATIVE_PATH + " IN (?,?) AND " + HALF + " AND " + MediaStore.MediaColumns.DATE_ADDED + "<?";
        String[] with = {FOLDER, WORK, String.valueOf(begun / 1000 - 5)};
        try (Cursor c = pending(own, with)) {
            while (c != null && c.moveToNext()) {
                Uri u = ContentUris.withAppendedId(ALL, c.getLong(0));
                if (keep.contains(u.toString()) || now.contains(u.toString())) continue;
                halves.take(u.toString());
                files().delete(u, null, null);          // a half, and nobody is left who could make it whole. No condition: not every Android may take one here
            }
        } catch (RuntimeException e) {
            // next time
        }
        old(System.currentTimeMillis() - KEEP);
    }

    @SuppressWarnings("deprecation")
    private Cursor pending(String own, String[] with) {
        String[] want = {MediaStore.MediaColumns._ID};
        if (Build.VERSION.SDK_INT < 30) return files().query(MediaStore.setIncludePending(ALL), want, own, with, null);
        Bundle b = new Bundle();
        b.putString(ContentResolver.QUERY_ARG_SQL_SELECTION, own);
        b.putStringArray(ContentResolver.QUERY_ARG_SQL_SELECTION_ARGS, with);
        b.putInt(MediaStore.QUERY_ARG_MATCH_PENDING, MediaStore.MATCH_INCLUDE);
        return files().query(ALL, want, b, null);
    }

    void empty() {
        old(Long.MAX_VALUE);
    }

    private void old(long before) {
        File[] all = new File(app.getCacheDir(), "open").listFiles();
        if (all == null) return;
        for (File folder : all) {
            if (folder.lastModified() >= before) continue;
            File[] in = folder.listFiles();
            if (in != null) for (File f : in) f.delete();
            folder.delete();
        }
    }

    Uri address(String ref) {
        return hidden(ref) ? new Uri.Builder().scheme(ContentResolver.SCHEME_CONTENT).authority(Give.NAME).appendEncodedPath(Uri.encode(ref.substring(5), "/")).build() : Uri.parse(ref);
    }
}
