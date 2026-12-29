# What the page and the shell say to each other

The app is a small shell in Java and the page in `ui/`. This is all they have in common. The shell is built by APP, the page by ART; whoever changes something here tells the other one.

Version 1. `Shell.version` says it.

## Beginning

`index.html` loads the bridge before everything else:

    <script src="/shell.js"></script>
    <script src="/app.js"></script>

`/shell.js` comes out of the shell (`app/shell.js`), so it doesn't lie in `ui/`. The pretend one for the tests gives the same `window.Shell` at the same address. `window.Shell` is there at once, but the shell itself is only a moment later:

    const now = await Shell.ready        // {state, screens, copies}

Calls made earlier wait until then. Everything with an answer gives a Promise that **never rejects**: refusals are answers.
Events are functions you put there: `Shell.onNews = n => ...`. One each. What comes before you put one there is lost, but `ready` brings everything that matters.

**The same page runs twice** when there are two screens: once on each, as two pages that know nothing of each other but `tell`.

## What the page may do
The page comes from `https://legion.local/`, and nothing else exists for it: no network, no files. The rules it is served with:

    default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:;
    font-src 'self' data:; connect-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none';
    require-trusted-types-for 'script'; trusted-types 'none'

So: scripts only as files, no inline `<script>`, no `onclick=""`, no `eval`. `innerHTML = "..."` **throws**; build with `createElement` and `textContent` (a file name is a stranger's text). Styles may be inline. Shaders as text are fine. Everything in `ui/` is served with its right type; `ui/x/y.woff2` is `/x/y.woff2`.
`localStorage` works, both pages share it, and `unlink()` empties it. Use it for settings and what was open last. Nothing in there may matter if it's gone.

## Where a file is
As in LINK's protocol: `device:/path`, plain text, not encoded: `go:/Downloads/a b.txt`, `box:/D/Films/x.mkv`, `thor:/DCIM/1.jpg`. How folders and drives look inside is LINK's (`notes/LOOK-PROTOCOL.md`).
`here:` is this device's own folder Download/Legion, straight through the app. It only works as the goal of a copy, and it always works, also when Legion in Termux isn't running (then `thor:` is off, though the app is running on it: say it like that).

## Asking the PC

    const r = await Shell.call("GET", "/look?at=go:/Downloads")          // {status: 200, ...}: what the PC said, plus status
    const r = await Shell.call("POST", "/errand", {id, words}, {patience: 20})      // seconds, else 30

`method` is GET or POST. `path` is what LINK's protocol says, encoded as in an address (`encodeURIComponent`). The shell signs, checks the answer and puts the clock right by itself.

| status | what | the page gets |
|---|---|---|
| 200 | done | the PC's answer, `status` in it |
| 400 to 599 | the PC or the other device refused | `problem` (one word), `words` (a sentence for the owner, may be empty) |
| 0 | nobody answered | `problem: "away"`, `why`, `words` (always a sentence) |

`why` when status is 0:

| why | what it means |
|---|---|
| `unlinked` | the app isn't linked (yet, or any more). Show linking |
| `tailscale` | Tailscale is off on this device |
| `silent` | the PC doesn't answer: off, asleep, or Legion isn't running there. Offer `wake()` |
| `stranger` | something answered that isn't our PC. Nothing of it was taken |
| `clock` | the clocks don't fit, also after a correction |
| `slow` | it took longer than `patience` |
| `stopped` | the page was left meanwhile, or the shell is closing |

A bad call (a path with a line break, a method that doesn't exist) is `status: 400, problem: "call"`.

## What is new
The shell keeps the one long question (`/wait?live=1`) open while the app is seen, and both pages get every answer:

    Shell.onNews = n => {...}       // {all, of, now, errands, files, sent, vessel, heads, wake, ...}: the PC's answer to /wait, plus all

`all: true`: this is everything, forget what you had. `all: false`: only what changed since; put it in by `id`. A page that starts gets one with `all: true` by itself. Don't ask `/wait` yourself.
Nothing is asked while the app isn't seen. On coming back there is a new one with `all: true`.

    Shell.state()                   // what is known now, no waiting
    Shell.onState = s => {...}      // each time it changes

    {linked: true, online: true, why: "", words: "",             // why and words as above when online is false
     heads: [{head: "go", on: true, battery: 80, free: 212, ...}],      // from the last news
     can: {speak: true, wake: true, notify: true},               // wake: the shell knows how, and the PC is on this network
     device: "thor", version: "1.0", fake: false}

`Shell.wake()` → `{ok, words}`. Sends the PC the waking call. `ok` means sent, not awake; `onState` tells when it's there (up to a minute).

## Pictures, sound, video, text
Three makers of addresses. They give text at once and ask nothing; use them in `src`, `fetch` and `background`:

    Shell.at(where, mtime)          // the file itself, in pieces, so a video can be skipped through
    Shell.small(where, mtime)       // a small picture (at most 320 px) for lists. 404 if it can't be made one
    Shell.text(where, mtime)        // the first 256 KB as clean UTF-8, always as plain text. X-More: 1 if there is more

`mtime` is any text that changes with the file (its time and size), so an old picture isn't kept for a new file.
Pictures (jpg png gif webp avif bmp ico heic), sound (mp3 m4a aac ogg opus flac wav) and video (mp4 m4v webm mkv mov 3gp) have their right type; whether the device can play it shows in the element's `error`. Everything else, also SVG and HTML, comes as `application/octet-stream` or plain text and is never a page.
When it doesn't work the element gets `error`, and `fetch` gets a status as in the table (0 is 504 here) with the same JSON.
At most 6 of these run at once, the rest waits. Take away `src` when a picture isn't seen any more.

## Copying

    const c = await Shell.copy(from, to)            // to: a folder ("go:/Downloads", "here:"). {ok, id, words}
    Shell.stop(id)                                  // {ok, words}
    Shell.again(id)                                 // a broken one goes on where it was. {ok, words}
    Shell.clear(id)                                 // away from the list (not a running one). Without id: all that are over
    Shell.copies()                                  // the list now, no waiting
    Shell.onCopy = c => {...}                       // a change, at most 5 a second for each

    {id, from: "box:/Films/a.mkv", to: "here:", name: "a.mkv", size: 734003200, done: 1048576, speed: 41000000,
     state: "waiting" | "going" | "paused" | "done" | "broken" | "stopped",
     as: "a (2).mkv", words: "", folder: false, opens: false}

One call for each file or folder; the shell and the PC put them in a row. The list and the running ones are the same on both pages.
`speed` in bytes a second, 0 when unknown. `size` 0 or -1: not known yet. `paused`: the line is gone, it goes on by itself; `words` says what it waits for. `broken`: it won't by itself; `words` says why, `again` tries once more. `as`: the name it got, once it's done.
To `here:` the shell fetches it itself, with a notification, also when the app isn't seen. Everything else happens between the devices and the PC, and goes on without the app.

    Shell.open(where)               // {ok, words}. Opens it here with the app that Android has for it
    Shell.share(where)              // {ok, words}. Android's share sheet
    Shell.pick(to)                  // {ok, ids, words}. Android's file picker; what is picked goes to that folder

A file from another device is copied to `here:` first (it shows up in the copies with `opens: true`) and opened when it's whole. `where` may also be the `id` of a copy that is done.

## Speaking, feeling, notes

    Shell.speak()                   // {ok, text, words}. Android's own speech input. ok false and words empty: they closed it
    Shell.vibrate(ms)               // 1 to 200
    Shell.log(words)                // for finding mistakes. Never names of files or what was said
    Shell.leave()                   // closes the app, as Back does at the beginning

## Linking

    Shell.link(code, address)       // {ok, words}. 8 letters, and the PC's address as the PC shows it: 100.x.y.z or 100.x.y.z:port
    Shell.unlink()                  // {ok, words}. Always works here; words says so if the PC couldn't be told

`words` is always a sentence: "That code isn't right.", "Tailscale is off on this device.", "I can't reach Legion on the PC. ...". The key never comes to the page. After both, `onState` comes.

## Buttons

    Shell.onButton = b => {...}     // {name, down, again}

`name`: `up down left right a b x y l1 r1 l2 r2 l3 r3 start select`. `down: false` when it's let go. `again: true` while held (after 400 ms, then every 60 ms, only the four directions and the shoulders). The left stick and the D-pad are the same four directions, the shell makes one out of two. Android's Back is `b`.
What the letters mean goes by what is printed on the Thor: A is A.
Buttons go to **one** page, the one with the work (`role` "work" or "only"), whichever screen was touched last. The right stick: `Shell.onStick = s => {...}`, `{x, y}` from -1 to 1, only while it's moved, and once 0,0 at the end.
While a text field has the keyboard, letters go there as usual; `b` closes the keyboard first and only then comes to the page.
In a browser (tests) the pretend shell should make them from the keys: arrows, Enter a, Escape b, x, y, q w l1 r1.

## Two screens

    Shell.screens()                 // now, no waiting
    Shell.onScreens = s => {...}    // each time something changes: a page came or went, turned, swapped

    {role: "show" | "work" | "only",        // what this page is for
     place: "top" | "bottom",               // where this page is
     both: true,                            // the other page is there and listens
     me: {w: 1920, h: 1080, density: 2, hz: 120}, other: {w: 1240, h: 1080, density: 2, hz: 60} | null,
     swapped: false, way: "activity"}

At first the top one (the big one) has `show` and the bottom one `work`. `Shell.swap()` changes the two, and that is remembered. If a game or the owner takes one of the screens away, the other page gets `role: "only"` and must be able to do everything; when it comes back, the roles come back. Don't load anew: the same page lives on with another role. All pictures in `screens` are pixels; the page's own `innerWidth` is in its units.

    Shell.tell(anything)            // to the other page, as JSON, up to 256 KB. false: nobody is there
    Shell.onTell = what => {...}

`both` turning true is the moment to tell the other one what it needs to know; whoever comes later knows nothing. Messages arrive in the order they were sent, in about 5 ms. Something that moves across the hinge: send the beginning and the time it takes, not every step.

    Shell.second("auto" | "activity" | "presentation" | "off")       // how the second screen is opened. For the settings, under something like "Second screen": on, off

When neither page is seen (screen off, another app) nothing runs: `document.hidden` is true, animations stop, no question is open. On coming back `onNews` has `all: true`.

## What stays when the app is closed
The link, the swap and the way of the second screen, the list of copies of the last 7 days, `localStorage`. Not: pictures, texts and lists of other devices.
