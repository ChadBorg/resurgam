# What the page and the shell say to each other

The app is a small shell in Java and the page in `ui/`. This is all they have in common. The shell is built by APP, the page by ART; whoever changes something here tells the other one.

Version 3: after LINK's protocol, FIX's holes and THE STAGE. `Shell.version` says it. Since then: `onForgot`, 12 letters for linking, where the app was started, `onShared`, `feel`, sound, `why: "unknown"` and `"locked"`, holding Home, another device's screen (`see`), this screen on another device (`onSeen`), and that there is only one of him (`onHe`, `onTear`).

## Beginning

`index.html` loads the bridge before everything else:

    <script src="/shell.js"></script>
    <script src="/app.js"></script>

`/shell.js` comes out of the shell (`app/shell.js`), so it doesn't lie in `ui/`. The pretend one for the tests gives the same `window.Shell` at the same address. `window.Shell` is there at once, but the shell itself is only a moment later:

    const now = await Shell.ready        // {state, screens, copies, sight, seen, he, has}

Calls made earlier wait until then. Everything with an answer gives a Promise that **never rejects**: refusals are answers.
Events are functions you put there: `Shell.onNews = n => ...`. One each. What comes before you put one there waits for you.

**The same page runs twice** when there are two screens: once on each, as two pages that know nothing of each other but `tell`.

## What the page may do
The page comes from `https://legion.local/`, and nothing else exists for it: no network, no files. The rules it is served with:

    default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' https://files.legion.local data: blob:;
    media-src https://files.legion.local blob:; font-src 'self'; connect-src 'self' https://files.legion.local; worker-src 'self';
    base-uri 'none'; form-action 'none'; frame-ancestors 'none'; require-trusted-types-for 'script'; trusted-types 'none'

So: scripts only as files, no inline `<script>`, no `onclick=""`, no `eval`. `innerHTML = "..."` **throws**; build with `createElement` and `textContent` (a file name is a stranger's text). Styles may be inline. Shaders as text are fine. Everything in `ui/` is served with its right type; `ui/x/y.woff2` is `/x/y.woff2`.
`localStorage` works, both pages share it, and `unlink()` empties it. Use it for settings and what was open last. Nothing in there may matter if it's gone.
The WebView on the Thor is 134.

## Where a file is
As in LINK's protocol (`notes/LOOK-PROTOCOL.md`, "Places"): `go:/Downloads/a b.txt`, `box:/+D/Films/x.mkv`, `thor:/DCIM/1.jpg`. Plain text, letter for letter, not encoded. `go:` or `box:` alone is that device's usual place, good for "throw it at the device".
`app:` is the Thor's own folder Download/Legion, straight through the app. It only works as the goal of a copy, and it works also when Legion in Termux isn't running (then `thor` is `off`, though the app is running on it: say it like that, "Legion in Termux isn't running"). What a Claude sends for its own work (`legion send --workshop`) lands in Download/Legion/Workshop instead, which the gallery leaves out; the `at` of such a copy says so.

## Asking the PC

    const r = await Shell.call("GET", "/look/list?at=" + encodeURIComponent("go:/Downloads"))      // {status: 200, ...}: what the PC said, plus status
    const r = await Shell.call("POST", "/errand", {id, words}, {patience: 20})                      // seconds, else 15

`method` is GET or POST. `path` is what LINK's protocol says, encoded as in an address (`encodeURIComponent`). The shell signs, checks the answer and puts the clock right by itself.

| status | what | the page gets |
|---|---|---|
| 200 | done | the PC's answer, `status` in it |
| 400 to 599 | the PC or the other device refused | `problem` (one word), `words` (a sentence for the owner, may be empty) |
| 0 | nobody answered | `problem: "away"`, `why`, `words` (always a sentence) |

`why` when status is 0:

| why | what it means |
|---|---|
| `unlinked` | the app isn't linked (yet, or any more): there is no key. Show linking |
| `unknown` | the PC says it doesn't know this app any more, but nobody can prove that: something else may answer there. The key stays, the shell goes on trying (20 s). Say `words`, offer "Link again" second, not first |
| `locked` | Android's store for keys doesn't answer just now. It is tried again, nothing is lost |
| `tailscale` | Tailscale is off on this device |
| `asking` | only in `state()`: the first question is under way, at the start and right after linking. Nothing is wrong, so nothing red |
| `silent` | the PC doesn't answer: off, asleep, or Legion isn't running there. Offer `wake()` |
| `stranger` | something answered that isn't our PC. Nothing of it was taken |
| `clock` | the clocks don't fit, also after a correction |
| `slow` | it took longer than `patience` |
| `stopped` | the page was left meanwhile, or the shell is closing |

`problem: "covered"` (403) comes from the shell itself: the last touch went through a window of another app, so nothing of weight happens by it (sending, errands, answers, linking). Say `words`; the button A does it. Looking and scrolling always work.
A bad call (a path with a line break, a method that doesn't exist) is `status: 400, problem: "call"`.

## What is new
The shell keeps the one long question (`/wait?live=1`) open while the app is seen, and both pages get every answer:

    Shell.onNews = n => {...}       // {all, of, now, errands, files, sent, vessel, heads, ledger, ...}: the PC's answer to /wait, plus all

`all: true`: this is everything, forget what you had. `all: false`: only what changed since; put it in by `id`. A page that starts gets one with `all: true` by itself. Don't ask `/wait` yourself. The copies in it (`jobs`) come through `onCopy`, take them from there.
Nothing is asked while the app isn't seen. On coming back there is a new one with `all: true`.

    Shell.state()                   // what is known now, no waiting
    Shell.onState = s => {...}      // each time it changes

    {linked: true, online: true, look: true, why: "", words: "",     // why and words as above when online is false. look false: the PC's Legion is too old, words says so
     can: {speak: true, wake: true, notify: true, tilt: true, hold: true},       // wake: the shell knows how, and the PC is on this network
     set: {swapab: false, second: "auto", feel: true, sound: true, volume: 0.7, drives: true, sparing: true, hold: false},     // see "Settings"
     app: "1.0", webview: "134.0.6998.39", android: 13, fake: false}

`Shell.wake()` → `{ok, words}`. Sends the PC the waking call. `ok` means sent, not awake; `onState` tells when it's there (up to a minute).
`Shell.echo(head)` → `{ok, ms, words}`. The whole way from here to that device and back, measured.

## Pictures, sound, video, text
Four makers of addresses. They give text at once and ask nothing; use them in `src`, `fetch` and `background`. They all lead to `https://files.legion.local`, which the shell answers and which is never the page's own place:

    Shell.at(where, item)           // sound and video, in pieces, so it can be skipped through. Anything else: the bytes as they are, up to 64 MB
    Shell.picture(where, item)      // a picture made to fit the big screen (at most 2560 px), also HEIC from an iPhone. Moving ones (gif, webp) keep moving
    Shell.small(where, item)        // a small picture (at most 320 px) for lists. 404 if it can't be made one: then show the sign of its kind
    Shell.text(where, item)         // the first 256 KB as clean UTF-8, always as plain text. X-More: 1 if there is more

`item` is the file's entry out of a list (or any text): its time and size go into the address, so an old picture isn't shown for a new file. Pictures and small ones may be put into WebGL and canvas (`crossOrigin = "anonymous"`), and `fetch` works.
Sound (mp3 m4a aac ogg opus flac wav) and video (mp4 m4v webm mkv mov 3gp) have their right type; whether the device can play it shows in the element's `error`. Everything else, also SVG and HTML, comes as `application/octet-stream` or plain text and is never a page.
When it doesn't work the element gets `error`, and `fetch` gets a status as in the table (0 is 504 here) with the same JSON.
Lists go first; at most four of these run at once, the rest waits in the order they came. Ask for small ones only for what is to be seen. No preview by itself for an item with `cloud`.

## Copying

    const r = await Shell.copy(from, to)            // from: one place or a list, to: a folder ("go:/Downloads", "box:", "app:")
                                                    // {status, copies: [job, ...], words}, as LINK's POST /look/copy
    Shell.copy(from, to, id)                        // id: a number of your own, 16 letters out of 0-9a-f. When no answer came, the same number with the same list asks again without copying twice
    Shell.stop(id, all)                             // {status, words}. all: with everything that was asked for in the same go, also if that is still on its way to the PC; then {ids} says which ones those are. An older PC doesn't say it, and stops the one
    Shell.again(id)                                 // a broken or stopped one goes on. {status, words}
    Shell.forget(id)                                // away from the list here (not a running one). Without id: all that are over. {ok}
    Shell.onForgot = ids => {...}                   // these are off the list now, on both pages
    Shell.row(words)                                // what waits in this page and the PC hasn't been asked for yet (row.js), in the page's own words, each time it has changed. "": nothing
    Shell.rows()                                    // {rows: [words, ...]}: what pages left behind that are gone, or the app when it ended. Only the first page that asks gets it, and goes on with it
    Shell.copies()                                  // the list now, newest first, no waiting
    Shell.onCopy = (job, when) => {...}             // a change; while it runs ten times a second

A job is LINK's (`id name kind from to at size done files here speed state problem words made ended left`), `state`: `waiting going done failed stopped`. What the shell puts to it: `opens: true` when it was fetched to be opened, `part` (0 to 1, how much of it is done, for the fire), and `half: true` when a stopped or failed one can go on.
**How the numbers run:** the PC tells how far it is four times a second at most. The shell passes that on in steps, ten a second, a quarter of a second late, so it moves evenly and never says more than what has really arrived. Both pages get the same numbers with the same `when` (the shared clock, below). Nothing comes when nothing moves: a copy that stands still sends no steps.
Both pages see the same list. Everything goes on without the app, with one exception: what goes to `app:` the shell fetches itself, with a notification, also when the app isn't seen; when it was killed it goes on at the next start.
`app:` takes only single files. For a folder on the Thor use `thor:/...`.

    Shell.open(where)               // {ok, words}. Opens it here with the app that Android has for it
    Shell.share(where)              // {ok, words}. Android's share sheet
    Shell.pick(to)                  // {ok, copies, words}. Android's file picker; what is picked goes to that folder

A file from another device is copied to `app:` first (it shows up in the copies with `opens: true`) and opened when it's whole; the answer comes when that begins. `where` may also be the `id` of a job to `app:` that is done: then at once. If it's gone from the folder: `ok: false`, "It's no longer there."
Programs (apk, exe, ...) are never opened, only copied; `words` says so.

## "Share" in other apps
In the gallery, the browser, a file app: Share, "Send with Legion". The app opens (or comes forward) and both pages get

    Shell.onGiven = id => {...}     // that one is answered, on this page or on the other: whoever still asks about it stops asking
    Shell.shares()                  // those nobody has answered yet
    Shell.onShared = s => {...}     // {id, files: [{name, size, kind, at}], size, more}      more: so many beyond the first 100 were left out
    Shell.give(id, to)              // {ok, copies, words}. to: a folder or "box:", "go:". From then on they are copies like all others
    Shell.refuse(id)                // {ok}. They don't want to
    Shell.onWords = w => {...}      // {words, bad}: something to be read now, whatever page is open. Only the page with the work on it gets it, e.g. when nothing of what was shared can be read

**Nothing goes anywhere before the owner has pressed something for it on the page**: any app could send that. Show what it is and ask where to; the usual places (`box:`, `go:`) are one press. For pictures `Shell.small(file.at)` and `Shell.picture(file.at)` work, for nothing else. An offer lives as long as the app does, the last five are kept. Words shared (a link, a note) come as a small text file.
When the app isn't linked it comes all the same: say that first.

## When nobody looks
What the owner has begun here (a copy, an errand) is looked after for up to half an hour when they leave the app, and an ordinary notification says when the mother box asks something, when it's done, or when it didn't work. The page does nothing for that. At rest nothing runs.
Android's quick settings have a tile "Wake the PC" if the owner puts it there.

## The PC and the Go in every app
In Android's own "open a file", whichever app opens it, there are two more drives, "My PC" and "Legion Go". What the owner picks there is read piece by piece while that app has it open, nothing is copied and nothing can be written. The page does nothing for that; it only has the switch: `Shell.set({drives: false})`.

## Holding Home
When the owner has chosen Legion as Android's assistant, holding Home brings his three heads up from below, over whatever is there: he looks at the screen, and "To my PC" or "To my Go" sends the picture. That is the shell's own small window (`Held`, `Glass`), without the page; the copy is one like all others. "Choose a folder" opens the app with `onShared`.
An app can't make itself the assistant, the owner does that once. The page needs one line for it, where `state().can.hold` is true and `state().set.hold` isn't:

    Shell.assistant()               // {ok, words}. Opens the right place in Android's settings
    // "Hold Home and he sees your screen. Touch here, then Digital assistant app, then Legion."

`state().set.hold` is true when it's done. It can't be set from the page.
His heads are drawn out of `ui/naberius.js` by `held/heads.js`. When he changes there, make them anew (the first lines of that file say how).

## Another device's screen
The picture of the PC or the Go lies **behind the page that has the work** (`role` "main" or "only"), as large as it fits, in the middle, in its own shape. It is there from `see()` on, but nobody sees it as long as the page is opaque. So the tear is the page's: when the state is `on`, cut a hole into everything the page draws (a `mask`, or `clearRect` on the canvas, and no background on `html` and `body` below it), let it grow, and the other screen is really behind it. Closing goes the other way: paint it shut, then `unsee()`.

    Shell.see("box" | "go")         // {ok, words}. From either page. A new one ends the old one
    Shell.unsee()                   // it's over. Also right for closing a message ("over")
    Shell.sight()                   // now, no waiting. Shell.ready has it, too
    Shell.onSight = s => {...}      // both pages, each time something changes

    {state: "none"}                                         // nothing
    {state, see: "box", why, words, note, digits,           // words: ready to be shown. digits: four of them, only in "digits"
     w: 1920, h: 1080, fps: 120, codec: "hevc",
     steer: ["pad", "touch", "mouse", "keys", "text"],      // what it lets itself be steered with. Empty: look, but don't touch, and note says why
     hand: "mouse" | "pad" | "",                            // what the controller is over there just now. "": nothing to choose
     to: "game" | "desktop" | "",                           // only the Go: where its button leads, to Game Mode or to the desktop. "": no such button
     asks: "", changes: false,                              // asks: what would close with that, a question with Switch and Stay. changes: it's under way or not answered yet, the button waits
     plays: false,                                          // a game surely runs over there: "Your game stays open". Not known, or only a film over the whole screen: false
     where: "desktop" | "game" | "top", sound: true, loud: false, quality: "sharp" | "even" | "quick",
     poor: false, note: ""}                                 // poor: the network doesn't keep up. note: something to know while it runs ("Your Go is locked. Unlock it here."), "" when it's over

| state | what is to be seen |
|---|---|
| `calling` | he reaches for it. Usually under a second |
| `waking` | the PC sleeps (or the way to the Go leads over a PC that sleeps): the shell called it by itself and waits up to 100 seconds. Then it goes on by itself, `words` says so |
| `asking` | somebody has to say yes over there: `words` |
| `digits` | only once, with the PC: show `digits` BIG, and `words` (where to type them). `why` is "wrong" when the ones before were mistyped: these are new ones |
| `opening` | the first picture is on its way: begin the tear here |
| `on` | the picture is there. Hands, buttons and sticks belong to it now, `onButton` is silent |
| `again` | the line broke, it's tried again for ten seconds. The last picture stays; close the tear halfway, or let it flicker. Or the Go changes between Game Mode and its desktop: then `words` says that, and it takes up to 45 seconds |
| `over` | it ended, or didn't work: `words`. `why` is `asleep` when the PC didn't wake up, or can't be woken from here: then `words` says why |

`state().can.wake`: whether the PC could be woken from here, `state().can.far`: why not, ready to be shown instead of "it doesn't answer". Good to say before anybody presses.

**One press ends it: Back** (the key and the gesture). The shell does that by itself in every state, so say it once where it's seen: "Back closes it". When the app is left, the look ends as well, and comes back by itself when they return within half an hour.

    Shell.onNumbers = n => {...}    // {hz: 60, ms: 8, mbit: 24.3} once a second while it's on: pictures shown, there and back, how much comes. For whoever wants to see them, never in the way
    Shell.seeing({quality: "sharp" | "even" | "quick"})     // is remembered. With the PC the picture blinks for it once. Each asks the PC for all the pictures this screen can show, only "even" (balanced) for 60 a second at most when this device is surely in another network than the PC (`Road.away`), as it is when the look begins
    Shell.seeing({monitor: true})   // only with the PC: its next monitor. What there is to say comes in `note`
    Shell.seeing({to: "desktop"})   // only with the Go, and only where `to` leads. It does it, or `asks` first: then {to: "desktop", sure: true} is Switch, and {to: ""} is Stay. See below
    Shell.seeing({sound: false})    // here. {loud: true}: the PC's own speakers play, too (from the next look on)
    Shell.seeing({hand: "mouse"})   // the controller is a mouse over there, or itself again: {hand: "pad"}. See below
    Shell.veil(true)                // the page has something of its own over the picture (a menu, a question): touches and buttons are the page's until veil(false)

**The lower screen while it's on** is the place for the hands that a picture doesn't have. A pad for the pointer, the keyboard, quality, sound, numbers, "Close":

    Shell.steer.move(dx, dy)        // the pointer, in points: finger movement times 1.5 to 2 feels right, more when it's fast
    Shell.steer.wheel(dx, dy)       // 120 is one notch. Up is positive
    Shell.steer.click(0, true)      // 0 left, 1 right, 2 middle. true down, false up; without it: a click
    Shell.steer.key(28)             // a key by its number: Escape 1, Backspace 14, Tab 15, Enter 28, Ctrl 29, Shift 42, Alt 56, F1 59 to F10 68, F11 87, F12 88, Home 102, Up 103, Page up 104, Left 105, Right 106, End 107, Down 108, Page down 109, Delete 111, Windows 125. (code, true) down, (code, false) up
    Shell.steer.text("Grüße")       // letters as they are. For a text field: send what was added in "beforeinput", then empty it

    Shell.onKeyboard = k => {...}   // Y as a mouse: {away: false}: our own keyboard comes or goes; where it can't be (no hand told), the cursor goes into the field for letters, which brings Android's. {away: true}: Android's was there and has gone, so the cursor comes out and ours is there again

**The controller over there** is itself or a mouse (`Mouse.java`), both on the PC and on the Go. As a mouse: right stick pointer, B or R2 left button (held: pulls), X or L2 right button, left stick wheel, D-pad arrows, A Enter, SELECT Escape, Y keyboard, L1 or R1 held: slow and exact. START held for 0.6 s changes from one to the other, tapped it's a START (held back until it's let go of, together with another button it goes at once). It begins as a mouse on a desktop and as a controller in a game or while nobody knows, and changes by itself when a game begins or ends there: the PC says whether something fills its screen, the Go whether it's in Game Mode or a game of Steam's runs. What the owner chose counts more, until the look ends or that is what it would be anyway. At each change everything is let go of, the controller stays plugged in, and what is held in that moment counts only when it's pressed anew. When somebody else gets the buttons, a question comes up over the picture or A and B change places, everything that is down over there is let go of too, also the keys of a real keyboard and the buttons of a real mouse; whatever comes after that counts, because nobody here may have heard that a finger has gone. The shell lets it be felt, the pages only show it.

**Game Mode and the desktop** are two worlds on the Go, and going from one to the other ends the first with everything in it, without asking any program. So the Go says what would close (a game of Steam's, the programs with a window, by their names, never a window's title), and only `sure` after that question does it; with nothing open one press is enough. While the question stands nothing that is pressed goes over there: what was held is let go of, B is Stay, and A is Switch once it has stood there for 0.6 seconds. What the Go starts with stays as it is. Its line breaks for that and comes back by itself; until then everything says "Your Go is changing to the desktop ...", nothing speaks of a broken line. If nothing comes of it, `note` says so and what to do instead; a locked desktop has to be unlocked first, because Game Mode begins without a password. Only a Go that knows this has the button.

One finger taps: left. Two fingers tap: right. Two fingers move: the wheel. Hold, then move: pull. That is what the owner knows from their own REDLINE.

## This screen on another device
The PC and the Go can look at the Thor's upper screen. The shell does all of it: the PC asks, Android asks the owner here (**every time**, that can't be switched off and shouldn't be), a bat's open eye lies at the upper edge over every app as long as it lasts and says who, one touch on it ends it. The page is told, and shows what it likes, nothing has to be:

    Shell.onSeen = s => {...}       // {state: "none" | "asking" | "on", by: "box" | "go", words}. Shell.seen() is now
    Shell.hide()                    // ends it from the page
    Shell.show("box" | "go")        // {ok, words}: opens it over there from here. Up to 20 seconds, and onSeen "asking" can come before the answer
    Shell.set({shown: false})       // for the settings, on at first: "My PC and my Go may look at this screen". Off: nobody is even asked
    Shell.allow("touch")            // {ok, words}. Opens Android's settings, where the owner turns on that the others may also press here. state().set.touch says whether it's on
                                    // "Let my PC and my Go press here, too. Touch here, then Legion, then on."

The first time there is one more thing to allow, the sign over other apps, and one to answer, the sound of the apps (Android calls it "record audio"; the microphone is never opened). The shell leads there by itself.
A look from outside while the app is shut: Termux rings, a touch on its message opens the app and Android's question, and after the yes the app steps back again.

## There is only one Naberius
While he is on the Go's desktop he isn't here, and the other way round. **In doubt he is here:** he is only away while the PC says so and is there to say it. Without a line, with an older PC, with a device that has gone, he sits in his chair.

    Shell.onHe = h => {...}         // {here: false, at: "go" | "box"}: the chair is empty, the book still open. {here: true, at: ""}: he is back. Shell.he() is now
    Shell.come()                    // calls him back: a touch on the empty chair, or anything that needs him (a letter to burn). He's here at once, nobody waits for the network
    Shell.onTear = t => {...}       // {id, from: "thor", to: "go", at}: a letter is on its way. At the moment `at` (Shell.clock()) the air tears open on BOTH devices: here the bat flies in, over there the same one comes out. Or the other way round, when `to` is "thor"

Opening the app calls him here, leaving it lets him go; the shell does that. `at` lies a little ahead when all is well, or up to 1.5 seconds back: then begin at once.

## What he has
The old staff, the grand staff or the gauntlet, and which one of the flock is missing for it. `ui/has.js` is the one place in the page that says so (`has.what`, `has.bat`); nobody else keeps it. The shell writes its record down word for word, up to 400 letters, and it's on the disk before the answer comes, also if the app is killed right after. It stays when the app is unlinked.

Since 2.0.2 the page asks and says none of this any more: he has his old staff whenever the app is opened, and what comes later belongs to that visit alone. The line is still here for a page from before.

    Shell.has(record)               // {ok}
    (await Shell.ready).has         // what was kept last, as text, or ""

The record goes to all devices by `Shell.call("POST", "/has", {has: record})`, only from the app: the answer is `{has: record}`, the later one of the two. Every `onNews` of a PC that knows it brings `has` (or `null`). An older PC says nothing of it, or 404, and then the record stays here until a newer one takes it.

## Speaking, feeling, notes

    Shell.speak()                   // {ok, text, words}. Android's own speech input. ok false and words empty: they closed it
    Shell.feel(what)                // "tap" "thud" (the slam) "stamp" (the wax) "tear" "crackle" (the fire): once each, right when it's to be seen. "pulse": one beat of his heart
    Shell.vibrate(ms)               // 1 to 200, for anything else
    Shell.log(words)                // for finding mistakes. Never names of files or what was said, and whatever has a : or a / in it is left out.
                                    // "round reads 0.6 2.8 0, ahead 1.7 14 17, up 0.6 15 6" (small letters, numbers, commas): what his last way through the room cost; the last one stands in `dumpsys` as well
    Shell.leave()                   // closes the app, as Back does at the beginning

## His fire in the rings round the sticks

The AYN Thor has a ring of light round each stick. While Legion is what the owner has before them, his fire burns in them. `Rings.java` can write to those two files and nothing else, `Fire.java` knows what burns and keeps the rules. `state().can.fire`: there are rings here and they can be given back; without it nothing of this exists, not even a line in the settings.

**Each ring is one light.** The device knows two zones a ring, but what is seen is one colour (tried with the owner), so both are always told the same. What there is to tell with: brightness, colour, time, and left against right.

**One flame, not two.** The rings follow the very light of the picture. After each picture `rings.js` reads it off: the candles at the two edges, next to the sticks, and every other lamp in the scene. **So a new scene needs nothing for it: put a lamp into the scene, and it's in the rings, on its side, in its fire's colour.** What lasts only a moment and isn't light in the cave is one call, from either page:

    Shell.flare("move", {way: "up"})            // one step in the menu, like the candle that shows where one is: "down" it's drawn out, "up" it ducks, "left" and "right" that side flares and the other ducks
    Shell.flare("send", {of: "thor", back: false, over: 900})     // something leaves in the fire of that device, left to right. back: right to left
    Shell.flare("asks")                         // somebody has to say something: it ducks and stands up
    Shell.flare("fails")                        // it has no air: it shrinks, hangs on, dies down to the embers, and catches again
    Shell.flare("lost")                         // blown out: embers for two seconds, then it catches. The shell says this one itself when the PC doesn't answer any more
    Shell.flare("rises")                        // he gets up: it swells

Each lies on top of the candles and ends by itself. Say one only when the screen says the same in that moment.

**When nothing happens it breathes**: ten seconds after the last flare, letter or setting, from the candle down to the last red and up again, 7 s, as the owner has seen it and wanted it. While he sleeps slower and lower, while the PC doesn't answer redder. It never goes dark while Legion is there. How deep, how long, when, and how far the sticks are apart stands at the top of `Fire.java`.

    Shell.glows({l: 1, r: 1, more: [0, 0], own: [0, 0], of: "go", full: -1, asleep: false})      // only rings.js does this. 1 is a candle that stands still. full: how far a letter has burnt
    Shell.rings(true)                           // from now on: Shell.onRings = r => {...}, {l: [r, g, b], r: [r, g, b]}, 0 to 255: exactly what was written, only when it changes. false: stops
    Shell.set({fire: {on: true, bright: 5, hue: "auto", wild: 3, quick: 2, to: ["candles", "rest", "menu", "him", "looks", "files", "warns", "game"]}})
                                                // all or some of it. bright 1 to 10, wild (how strongly it reacts) 1 to 5, quick 1 to 3. hue: "auto" (candles, and each device its own fire), "ember", "gold", "blue", "violet"
    // state().set.fire is the same, and {other, card}: other: Bifrost is there and hasn't been stopped, only one can have the rings. card: the owner hasn't been asked about that yet; {card: "seen"} when they have
    //                       and {why}: "" it burns. Else one word for why not: "off" (by the owner), "other" (Bifrost), "menu" (both off in the maker's own menu), "battery", "away" (something else is in front). "own" and "shut" (can't be read, can't be written) only stand in the log, there's no line on the page then
    Shell.allow("rings")                        // {ok, words}. Opens Bifrost's page in Android's settings, where the owner can stop it or uninstall it

What the shell sees to, whatever the page says:
- Left, another app in front (also on one of the two screens), nearly no battery, battery saver: it goes over to the owner's own colour within half a second, never through the dark. Closed, or the app falls over: at once, and if it's killed, at its next start. Screen off or lid shut: dark, and their colour comes up with the light.
- Switched off in the maker's own menu: ours stay off. The colour there changes: that is the one that comes back.
- While another device's screen is seen: the last ember, still, whatever happens. The line there breaks: it gets redder, once and slowly, and stays like that until the line is back. Without "game" in `to` it's dark as long as one looks.
- From one device's fire to another it goes down first, in its own colour, and comes up in the new one. A letter that catches waits at the bottom for a moment. The PC's red would only look like more of the candle's, so a send in it begins half a second later, with both sticks at their last ember.
- Nothing hops: in one round no more than a quarter of the light comes or goes, whatever happens. It walks there.
- Never more than three changes a second between bright and dark. At most twenty rounds a second for the candles, thirty while something happens. A breath is only looked at when it changes, about 16 times a second. None when nothing moves, all on a thread of its own.
- Down where it's dark the lamps know few steps, and green from 2 to 1 is half of it. So what rounding takes from the weak lamps the strong one gets (`Fire.whole`), and at the bottom only the red moves.

In the tests a folder stands in place of `/sys/class`. What real fire does and what was taken from it: slow (nearly all of a candle's flicker is slower than once a second), it ducks deeper than it leaps (here as there to about .57 and 1.16 of its light), and what goes out goes red before it goes dark: the last red is that of a coal at 930 degrees.

## Sound
The cave's sounds go through the shell, not through `<audio>` or an AudioContext: one way out for both pages, on the shared clock, as loud as the Thor's media volume says, and Android isn't asked to silence anybody. While music or a film plays (also a film on the page), everything here is a whisper (a third).

    Shell.sounds(["fire", "slam", ...])             // loads them. {ok, missing: [names]}. At the beginning, so nothing comes late
    const id = Shell.sound("slam", {at, volume, pan, rate, loop, fade})      // all of it may be left out
    Shell.tune(id, {volume, pan, rate, over})       // changes one that runs, evenly over `over` ms (100)
    Shell.hush(id, fade)                            // ends it (300 ms). Without id: everything on both pages

`at`: when it should be **heard**, by `Shell.clock()`. Ask 150 ms ahead or more and it fits the picture to a few milliseconds; without `at` it comes as soon as it can (about a tenth of a second). More than 400 ms late: not at all. `volume` 0 to 1, `pan` -1 (left) to 1, `rate` 0.25 to 4 (1.05 or 0.95 now and then, and no two steps sound the same), `fade` in ms at the beginning (2, a loop 400).
A loop lays its last 0.4 seconds over its beginning: any even recording goes on without a seam. At most 24 at once, then the oldest goes. Together they never go over -1 dB: a brake that sees peaks 5 ms ahead holds everything down for a moment, nothing is bent.
**The files:** `ui/sound/name.wav` (a-z 0-9 -), 16 bit PCM, one channel (or two), 8 to 48 kHz. For soft, dark sounds 22050 Hz and one channel are plenty: a minute is 2.6 MB. **A handheld's loudspeaker gives next to nothing below 350 Hz**: what is to be heard on the Thor lies above it, the deep is for headphones. `heard.mjs` and `ear.js` measure what's left above 300 Hz. One file at most 6 MB, all of them 24 MB in memory; for the app's size better stay under 6 MB together.
**Nobody looks: silent within 120 ms**, by itself. Loops go on when they come back, the rest is over. When he sleeps, `Shell.hush()`. When a page goes, what it began goes as well.
In the tests (`legion-app.sh desk`) what the Thor would play is written to `heard.wav` beside the pictures, in real time with all the silence; `(await t.desk("began")).clock` is the clock of its first sample.

## Linking

    Shell.link(code)                // {ok, words}. The 12 letters the PC shows for the app (ABCD EFGH JKMN): the address is in them
    Shell.link(code, address)       // or the 8 letters, and the address as the PC shows it: 100.x.y.z or 100.x.y.z:port
    Shell.unlink()                  // {ok, words}. Always works here; words says so if the PC couldn't be told

Only the letters `ABCDEFGHJKMNPRSTVWXYZ` occur (no I L O Q U), so a pad needs 21 keys. Spaces and small letters don't matter. `words` is always a sentence: "That code isn't right.", "Tailscale is off on this device.", ... The key never comes to the page. After both, `onState` comes.

## Buttons

    Shell.onButton = b => {...}     // {name, down, again}

`name`: `up down left right a b x y l1 r1 l2 r2 l3 r3 start select`. `down: false` when it's let go. `again: true` while held (after 400 ms, then every 60 ms, only the four directions, l1 and r1). The left stick and the D-pad are the same four directions, the shell makes one out of two. Android's own Back key and gesture is `b` as well.
Buttons go to **one** page, the one with the work (`role` "main" or "only"), **whichever screen was touched last**. The right stick: `Shell.onStick = s => {...}`, `{x, y}` from -1 to 1, only while it's moved, and once 0,0 at the end.
While a text field has the keyboard, letters go there as usual; `b` closes the keyboard first and only then comes to the page.
In a browser (tests) the pretend shell should make them from the keys: arrows, Enter a, Escape b, x, y, q w l1 r1.

## Two screens

    Shell.screens()                 // now, no waiting
    Shell.onScreens = s => {...}    // each time something changes: a page came or went, turned, swapped

    {role: "main" | "cave" | "only",        // what this page is for
     place: "top" | "bottom",               // where this page is
     both: true,                            // the other page is there and listens
     me: {w: 1920, h: 1080, density: 2.306, hz: 120}, other: {w: 1240, h: 1080, density: 2.306, hz: 120} | null,
     hinge: {side: "bottom", from: 340, to: 1580},     // where the other screen joins this one, in this screen's pixels. A guess: middle on middle
     swapped: false}

The top one (the big one) is `main`, the bottom one the `cave`. `Shell.swap()` changes the two, and that is remembered. If a game or the owner takes one of the screens away, the other page gets `role: "only"` and must be able to do everything; when it comes back, the roles come back. Don't load anew: the same page lives on with another role. `w h` and `hinge` are real pixels; the page's own `innerWidth` is in its units (the Thor: 833 x 468 on top, 538 x 468 below, about 24 less if Android shows its bar).

    Shell.tell(anything)            // to the other page, as JSON, up to 256 KB. false: nobody is there
    Shell.onTell = (what, when) => {...}
    Shell.clock()                   // milliseconds, the same on both pages to about a millisecond, runs on evenly

The cave says `Shell.sense(true)` when it begins and `Shell.sense(false)` when it ends. So the shell can count them: `adb shell dumpsys activity org.resurgam.legion | grep Legion:` names the role of each page, how many caves live in it (one, or there's a mistake) and how many sounds go on and on.

**Text fields** go through `asks()` in dom.js: a form that looks like a search. Any other field Chromium's Autofill reports to a server of Google's as soon as it stands there.

**Started on the lower screen** (its own launcher) the app takes only that one, `role: "only"`: on the upper one may be a game. `Shell.set({second: "auto"})` then takes both, a good thing for a button "Use both screens" whenever `role` is `only` and `state().set.second` isn't `off`. It also brings the cave back after something else had that screen.

`both` turning true is the moment to tell the other one what it needs to know; whoever comes later knows nothing. Messages arrive in the order they were sent, in a few milliseconds. `when` is `Shell.clock()` of the sender. What was told between the page's hello and the moment it sets `onTell` is handed over all at once, in the middle of that line: set it only after everything it needs is there, and throw away by its `when` whatever counts only now. A knock of the spine (`{bone}`) isn't kept at all.
**A bat over the hinge:** decide on one page, say when it begins, a little ahead, and let both draw by the clock:

    const begin = Shell.clock() + 60; Shell.tell({fly: id, begin, over: 700}); fly(id, begin, 700)
    // both: in requestAnimationFrame, t = (Shell.clock() - begin) / 700

When neither page is seen (screen off, another app) nothing runs: `document.hidden` is true, animations stop, no question is open. On coming back `onNews` has `all: true`.

    Shell.tilt(true)                // from now on: Shell.onTilt = t => {...}, {x, y} from -1 to 1, about 30 a second, only while it moves. false: stops
                                    // x: right side down, y: near side down, against how it was held at the beginning. Needs no permission

    Shell.sense(true)               // from now on, when something changes: Shell.onSense = s => {...}. false: stops. Needs no permission, runs only while the app is seen
                                    // {lux: 340 | null, heat: 0, battery: 63 | null, plugged: false, charging: false | null, saver: false}
                                    // lux: how bright the room is (bed at night 0 to 5, a lamp 50 to 300, daylight 1000 and up); null: this device can't tell
                                    // heat: 0 nothing, 1 warm, 2 hot, 3 and up very hot (Android's own steps)
                                    // charging: current goes into the battery. Plugged in, but full or held at a limit, is false; null: Android doesn't know. power(s) in kinds.js makes one word of it
                                    // saver: the owner has Android's battery saver on. Then nothing moves that needn't

    Shell.onTight = () => {...}     // Android runs out of memory: whatever is only kept to be quicker goes. Not after every short look at another app

## Settings the shell keeps

    Shell.set({swapab: true})       // A and B the other way round, if the Thor's buttons don't fit what is printed on them
    Shell.set({feel: false})        // nothing is felt any more (vibrate(ms) still is)
    Shell.set({sound: true, volume: 0.7})       // one switch, one volume in ten steps by ear, 2 dB each. On and at 7 of 10 at the beginning, where a sound is as loud as it was made
    Shell.set({drives: true})       // "My PC and my Go in other apps' file boxes". Off: also what was allowed before opens nothing
    Shell.set({sparing: true})      // "Save data on a hotspot": a screen starts at "fastest" when the line costs data or home is far away. Off: nobody looks what kind of line it is. The line on the page is only there if the shell has it
    Shell.set({second: "auto" | "activity" | "presentation" | "off"})     // how the second screen is opened. For the settings: "Second screen": on ("auto"), off

All are in `state().set`.

## New versions of the app
```js
Shell.state().version     // {number, date, there, may, returns, proven, step, part, wanted, words, away, moment, failed, why, reason, waits, new, brought, open}
await Shell.update("look")    // {ok, words, why, away}: asks the PC and fetches it. ok false: nobody knows; why is the reason alone, away: the PC is only off or out of reach
await Shell.update("may")     // {ok, words}: Android's page for the one right that is missing while `may` is false, then as "look". Granting it can end the app: then no answer comes
await Shell.update("now")     // {ok, words}: puts it in. The app closes with that
await Shell.update("seen")    // what is new has been read
await Shell.update("opened")  // the page "Version" is open again after "now"
```
The shell does it all by itself (`Fresh.java`): the PC says in its news that it has one, it is fetched over the signed line, looked at, and put in a minute after the app was left, never while a copy runs. Swiping the app out of the list of recent apps ends all of it, that minute too: then `waits` is true at the next opening, and the page asks. `there` is the newest number known, `step`: `""`, `fetching`, `ready` (it lies here), `asks` (Android wants to hear it from the owner) or `putting`. `part`: how much has come while it is `fetching`, in percent. `wanted`: the owner said `"now"` while something was under way, so it goes in after that. `words` says what went wrong; `away`: only because the PC is off or out of reach, so nothing is broken. `moment`: the PC fell silent in the middle of it, most likely to put its own new version in; `words` says so, and it's tried again by itself for up to a minute, going on where it was. `failed`: the number that didn't go in, if `words` is about that (otherwise 0); then `why` says what it means for the owner, and `reason` what Android said. `new` are up to three sentences, until `"seen"`; `brought` are the same ones for as long as this version is here. `may: false`: the owner hasn't allowed it in Android yet, so nothing goes in by itself; `"now"` opens that page of Android's. After `"now"` the app comes back by itself, on the screen where it was, if `returns` is true: Android 13 lets an app open itself from the background when the owner allows it to lie over other apps (`Shell.allow("sign")` leads to the switch; the rule: developer.android.com/guide/components/activities/background-starts). Whether it really does, only the device can show: `proven` is true once it has opened by itself, and false again as soon as it didn't. A notification says so in any case. If the owner has gone on to something else meanwhile, a game, say, nothing opens over it: then it's only said. The new one finds `open: true` until the page says `"opened"`, also when it was opened by hand: then it begins on the page "Version".

## What stays when the app is closed
The link, the swap, the settings above, `localStorage`. The settings also survive `unlink()`. The list of copies is the PC's, and what it hasn't been asked for yet lies here (`rows`) until a page goes on with it; `unlink()` forgets it. Not: pictures, texts and lists of other devices.
