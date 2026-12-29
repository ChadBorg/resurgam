package org.resurgam.legion;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import android.webkit.MimeTypeMap;

import java.io.File;
import java.io.FileNotFoundException;
import java.util.List;

/** Lets another app read one file that was fetched to be opened. Nobody gets in by themselves: only with a right given for that one address. */
public final class Give extends ContentProvider {
    static final String NAME = "org.resurgam.legion.give";

    /** Behind the address, or nothing. Only "number/name", and only below our own folder. */
    static File file(File cache, String path) {
        String[] p = path.split("/", -1);
        if (p.length != 2 || !p[0].matches("[0-9a-f]{16}") || p[1].isEmpty() || p[1].startsWith(".") || !p[1].equals(Text.clean(p[1]))) return null;
        return new File(new File(new File(cache, "open"), p[0]), p[1]);
    }

    private File file(Uri uri) {
        List<String> p = uri.getPathSegments();
        return p.size() == 2 && getContext() != null ? file(getContext().getCacheDir(), p.get(0) + "/" + p.get(1)) : null;
    }

    static String type(String name) {
        String t = MimeTypeMap.getSingleton().getMimeTypeFromExtension(Text.ending(name));
        return t == null ? "application/octet-stream" : t;
    }

    @Override public boolean onCreate() {
        return true;
    }

    @Override public String getType(Uri uri) {
        return uri.getLastPathSegment() == null ? null : type(uri.getLastPathSegment());
    }

    @Override public ParcelFileDescriptor openFile(Uri uri, String mode) throws FileNotFoundException {
        File f = file(uri);
        if (f == null || !mode.equals("r") || !f.isFile()) throw new FileNotFoundException();
        return ParcelFileDescriptor.open(f, ParcelFileDescriptor.MODE_READ_ONLY);
    }

    @Override public Cursor query(Uri uri, String[] want, String where, String[] with, String order) {
        File f = file(uri);
        String[] names = want == null ? new String[] {OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE} : want;
        MatrixCursor c = new MatrixCursor(names, 1);
        if (f == null || !f.isFile()) return c;
        Object[] row = new Object[names.length];
        for (int i = 0; i < names.length; i++) row[i] = OpenableColumns.DISPLAY_NAME.equals(names[i]) ? f.getName() : OpenableColumns.SIZE.equals(names[i]) ? (Object) f.length() : null;
        c.addRow(row);
        return c;
    }

    @Override public Uri insert(Uri uri, ContentValues values) {
        throw new UnsupportedOperationException();
    }

    @Override public int delete(Uri uri, String where, String[] with) {
        throw new UnsupportedOperationException();
    }

    @Override public int update(Uri uri, ContentValues values, String where, String[] with) {
        throw new UnsupportedOperationException();
    }
}
