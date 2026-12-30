// The sentence on the lower screen while another screen is on the upper one: the first touch takes the help away, but what happens to the line comes back however often somebody has touched it.
// node says.mjs <folder of the pages>
const ui = process.argv[2], box = () => { const heard = {}; return {heard, children: [], dataset: {}, style: {setProperty() {}}, hidden: false, textContent: "", classList: {toggle() {}, add() {}, remove() {}, contains: () => false},
  append(...k) { this.children.push(...k) }, replaceChildren(...k) { this.children = k }, setAttribute(k, v) { if (k.startsWith("data-")) this.dataset[k.slice(5)] = v }, remove() {}, setPointerCapture() {}, addEventListener(n, f) { (heard[n] ??= []).push(f) }, getContext: () => new Proxy({}, {get: () => () => ({data: []})})} }
const sent = []; Object.assign(globalThis, {ImageData: class { constructor(w, h) { this.data = new Uint8ClampedArray((w.length || w * h * 4)) } }, devicePixelRatio: 1, requestAnimationFrame: () => 0, document: {createElement: box, createElementNS: box, createTextNode: t => t, addEventListener() {}}, Shell: {feel() {}, seeing() {}, unsee() {}, steer: new Proxy({}, {get: (_, n) => () => sent.push(n)})}})
const {Hands} = await import(`${ui}/hands.js`); let wrong = 0; const want = (what, yes, but) => { if (!yes) { wrong++; console.log(`WRONG: ${what}: ${JSON.stringify(but)}`) } }
const go = {state: "on", see: "go", steer: ["pad", "touch", "mouse", "keys", "text"], hand: "mouse", to: "game", changes: false, asks: "", note: ""}, h = new Hands(box()); h.keyboard = false          // the pad for the finger, without our keyboard on it (keyboard.mjs)
const now = () => h.says.hidden ? "" : h.says.textContent, touch = () => { for (const n of ["pointerdown", "pointerup"]) for (const f of h.pad.heard[n] || []) f({type: n, pointerId: 1, clientX: 5, clientY: 5}) }
const CHANGE = "Your Go is changing to Game Mode ...", changing = {...go, state: "again", words: CHANGE, changes: true}
h.show(go); want("at first there's the help", now().startsWith("Slide to move the pointer"), now())
h.show(changing); want("a change is said", now() === CHANGE, now()); h.show(go); want("nobody has touched it yet: the help is there again", now().startsWith("Slide"), now())
touch(); want("the first touch takes the help away, and is a click", now() === "" && sent.join() === "click", [now(), sent])
h.show(changing); want("a change is said to whoever has touched it before, too", now() === CHANGE, now())
sent.length = 0; touch(); want("nobody hears a touch meanwhile, so it takes nothing away and goes nowhere", now() === CHANGE && !sent.length, [now(), sent])
h.show({...go, to: "desktop"}); want("it's there: the sentence goes, and the help stays away", now() === "", now())
h.show({...go, state: "again", words: ""}); want("a broken line is said as well", now().startsWith("The line broke."), now()); h.show(go); want("and when it holds again the sentence goes", now() === "", now())
h.show({...go, note: "Nothing has changed on your Go."}); want("so is what the Go says", now() === "Nothing has changed on your Go.", now()); touch(); want("a touch takes that away", now() === "", now())
// The wall behind hears which paper it has to hang up: the large one with the table on it, the small one, or none. Without our keyboard, for that would lie over it
const hung = []; h.helps = (on, wide) => hung.push(on ? wide ? "large" : "small" : "none"); const told = (what, as, ...states) => { hung.length = 0; for (const s of states) s ? h.show({...go, steer: ["pad", "touch", "mouse", "text"], ...s}) : touch(); want(what, hung.join() === as, [...hung]) }
told("a new look says it anew, although nothing is different", "large", {state: "over"}, {}); told("with the table there a touch takes no paper away", "", null)
told("as a controller there's only the sentence, and that's away already", "none", {hand: "pad"}); told("a sentence alone gets the small one", "small", {hand: "pad", note: "Your Go is locked."}); told("and it goes with the touch", "none", null)
told("back to the mouse", "large", {}); told("while the Go asks something no paper hangs behind the question", "none", {asks: "KWrite is still open on your Go."}); told("and after that it's there again", "large", {})
if (wrong) process.exit(1); console.log("the sentence on the lower screen comes back when something happens to the line: all right")
