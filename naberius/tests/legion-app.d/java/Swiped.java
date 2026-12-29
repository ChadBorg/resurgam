package org.resurgam.legion;

import java.io.BufferedReader;
import java.io.File;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.PrintStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.StandardCopyOption;

import org.json.JSONObject;

/** The app in a process of its own, so that it can be killed from one moment to the next. What it keeps lies in kept.json, as Android would keep it. */
public final class Swiped {
    /** From the test's side. */
    static final class App implements AutoCloseable {
        private final Process p;
        private final PrintStream to;
        private final BufferedReader from;
        private final Fake fake;
        private final File kept;

        App(Fake fake) throws IOException {
            this.fake = fake;
            kept = new File(fake.top, "kept.json");
            Files.writeString(kept.toPath(), Text.object("key", Text.hex(fake.key), "kept", new JSONObject(fake.kept)).toString());
            p = new ProcessBuilder(ProcessHandle.current().info().command().orElse("java"), "-Xmx256m", "-Djava.library.path=" + System.getProperty("java.library.path"), "--enable-native-access=ALL-UNNAMED", "-cp", System.getProperty("java.class.path"),
                    "org.resurgam.legion.Swiped", fake.top.getPath(), fake.own.getPath(), fake.ui.getPath()).redirectError(ProcessBuilder.Redirect.INHERIT).start();
            to = new PrintStream(p.getOutputStream(), true, StandardCharsets.UTF_8);
            from = new BufferedReader(new InputStreamReader(p.getInputStream(), StandardCharsets.UTF_8));
        }

        String ask(String what, Object... more) throws IOException {
            JSONObject o = Text.object(more);
            Text.put(o, "do", what);
            to.println(o);
            String s = from.readLine();
            if (s == null) throw new IOException("the app is gone");
            return s;
        }

        boolean until(String what, double seconds) throws IOException {
            return ask("until", "what", what, "seconds", seconds).equals("true");
        }

        /** As Android does it: SIGKILL, and nothing is said to anybody. */
        void kill() throws Exception {
            p.destroyForcibly().waitFor();
            JSONObject o = new JSONObject(Files.readString(kept.toPath())), k = o.getJSONObject("kept");
            fake.kept.clear();
            for (java.util.Iterator<String> i = k.keys(); i.hasNext(); ) {
                String name = i.next();
                fake.kept.put(name, k.getString(name));
            }
        }

        @Override public void close() throws Exception {
            if (p.isAlive()) kill();
        }
    }

    public static void main(String[] args) throws Exception {
        Line.alone = true;
        Fake fake = Check.fake = new Fake(new File(args[0]), new File(args[1]), new File(args[2]));
        File kept = new File(fake.top, "kept.json"), next = new File(fake.top, "kept.new");
        JSONObject was = new JSONObject(Files.readString(kept.toPath())), all = was.getJSONObject("kept");
        for (java.util.Iterator<String> i = all.keys(); i.hasNext(); ) {
            String name = i.next();
            fake.kept.put(name, all.getString(name));
        }
        fake.key = Text.unhex(was.getString("key"));
        Thread keeps = new Thread(() -> {
            for (String last = ""; ; ) try {
                String now = Text.object("key", was.getString("key"), "kept", new JSONObject(fake.kept)).toString();
                if (!now.equals(last)) {
                    Files.writeString(next.toPath(), last = now);
                    Files.move(next.toPath(), kept.toPath(), StandardCopyOption.ATOMIC_MOVE);
                }
                Thread.sleep(20);
            } catch (Exception e) {
                return;
            }
        });
        keeps.setDaemon(true);
        keeps.start();
        PrintStream out = System.out;
        System.setOut(System.err);
        Check.begin();
        Shell shell = Check.shell;
        Check.top.ask("hello");
        Check.low.ask("hello");
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in, StandardCharsets.UTF_8));
        for (String line; (line = in.readLine()) != null; ) {
            JSONObject o = new JSONObject(line);
            String got = "";
            switch (o.getString("do")) {
                case "come": Check.low.tell("come"); break;
                case "copy": got = Check.first(Check.top.ask("copy", "from", new org.json.JSONArray().put(o.getString("from")), "to", "app:")).optString("id"); break;
                case "yes": fake.screen.who.yes(); got = "true"; break;
                case "see": got = String.valueOf(Check.top.ask("see", "head", "go").optBoolean("ok")); break;
                case "words": got = shell.sight.state().toString(); break;
                case "sights": got = shell.sight.state().optString("state") + " " + shell.shown.state().optString("state"); break;
                case "until":
                    String what = o.getString("what");
                    got = String.valueOf(Check.until(() -> what.equals("online") ? shell.state().optBoolean("online") : what.equals("asking") ? shell.shown.state().optString("state").equals("asking") && fake.screen != null && fake.screen.who != null
                            : shell.sight.state().optString("state").equals(what), o.getDouble("seconds")));
                    break;
                default: got = "?";
            }
            out.println(got);
            out.flush();
        }
    }
}
