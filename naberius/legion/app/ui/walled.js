// The brick wall (behind.js) on the lower page. It's there as long as another device's screen is looked at, stands before the cave and under the buttons, and goes with the look. While it stands there nobody sees him, so his clock rests.
import {Behind} from "./behind.js"
import {NOTE, NOTES, LISTS} from "./charms.js"
import {slip, tries} from "./dom.js"
// Whether the lower page has this wall at all. false: his cave stays behind the buttons, nothing of the wall is fetched, drawn or heard
export const PLAYS = true
const COMES = 420, GOES = 300, BITE = 4          // ms: how long it takes to come up and to go, and how long at most it paints in one piece meanwhile
export class Walled {
  static on = PLAYS          // for a test that looks at both
  constructor(cave) {
    this.cave = cave; const h = this.hands = cave.hands; this.help = [true, NOTE]; h.covers = on => { this.keys = on; this.wall?.sleeps(on); this.covers() }          // the keyboard lies over the wall as well
    h.helps = (on, wide, high = 0) => { this.help = [on, (wide ? LISTS : NOTES)[high]]; this.wall?.helps(...this.help) }; h.touches = () => this.wall?.touched()
  }
  // The cave is covered by the wall or by the keyboard. It's told only when that changes
  covers() { const on = !!(this.keys || this.whole); if (on === !!this.did) return; this.did = on; this.cave.covers(on) }
  // What the shell says of the look, before the buttons are laid: so the wall lies under them. still: something else is before the page just now and opens it (opening.js): then the wall stands there whole at once and does nothing of its own until lets()
  sight(s, still = false) {
    if (!Walled.on || s.state !== "on" && s.state !== "again") return this.goes(); this.how = still ? "still" : "lives"; this.begins(s); if (still && !this.ready) this.paints(this.wall, 1 / 0); if (this.ready) this.stands()
    this.wall?.plays(s.where === "game" || !!s.plays || this.cave.heat > 1 || this.cave.low)
  }
  // He opens it himself and stands before all of it: it's painted meanwhile, and nobody sees it
  waits(s) { if (!Walled.on || this.wall) return; this.how = "waits"; this.begins(s) }
  begins(s) {
    this.head = s.see === "go" ? "go" : "box"; const ear = this.cave.ear; if (ear) ear.wall = s.sound === false          // while the sound of over there plays, nothing is heard of it
    if (this.wall) return; this.left?.(); const w = this.wall = new Behind(this.cave.root); w.helps(...this.help); w.onStrike = (...a) => this.cave.ear?.strikes(...a); w.fails = e => Shell.log?.(`wall: ${e.message}`); this.all = w.ready(); this.comes(0); this.fits(); this.timer = setTimeout(() => this.paints(w), 1)
  }
  // The words of the page that stand on its paper. The hands make them anew with every look. They come and go with the wall: nobody can read them on his coat
  words(e) { const w = this.wall; this.said = e || null; if (!w) return; w.words = this.said; if (e && !w.lay) e.style.visibility = "hidden"; this.comes() }
  // How much of the wall and its words is to be seen, and in how many ms it gets there
  comes(much, ms = 0) { const w = this.wall; if (much != null) Object.assign(w.canvas.style, {transition: ms ? `opacity ${ms}ms linear` : "", opacity: much}); if (this.said) Object.assign(this.said.style, {transition: w.canvas.style.transition, opacity: w.canvas.style.opacity}) }
  // The same place and the same size as the cave: one dot of it is one dot of his
  fits() { const c = this.cave.c.style; if (this.wall) for (const k of ["left", "bottom", "width", "height"]) this.wall.canvas.style[k] = c[k] }
  paints(w, bite = BITE) {
    if (this.wall !== w || this.ready) return; clearTimeout(this.timer); const t = performance.now(); try { while (!this.all.next().done) if (performance.now() - t >= bite) { this.timer = setTimeout(() => this.paints(w), 1); return } } catch (e) { slip(e); return this.goes() } if (bite < 1 / 0) this.stands()
  }
  get ready() { return !!this.wall?.lay }
  // It's painted. How it comes: slowly, and then it lives; or at once, and it does nothing yet
  stands(cut = null) {
    const w = this.wall, how = this.how; if (how === "waits" || w.lives || how === "still" && this.stood) return; const slow = how === "lives" && !this.stood; if (!this.stood) { this.stood = true; this.comes(1, slow ? COMES : 0); this.timer = setTimeout(() => { this.whole = true; this.covers() }, COMES + 30) } if (how === "lives") w.shows({cut, head: this.head})
  }
  // The gap in what lies before it: {left, right} say for each row how many dots of the wall are to be seen from the middle on, heat how strongly its edge burns. That lights the stones beside it
  glows(gap) { this.wall?.glows(gap) }
  // Nothing lies before it any more: from now on it lives. cut: the line of the blade, [x0, y0, x1, y1]; that scar closes with blood
  lets(cut = null) { if (this.how !== "still" || !this.wall) return; this.how = "lives"; this.wall.glows(null); this.stands(cut) }
  goes() { const w = this.wall; if (!w) return; clearTimeout(this.timer); this.wall = null; this.whole = this.stood = false; this.covers(); w.words = null; if (this.said) Object.assign(this.said.style, {visibility: "", transition: "", opacity: ""}); tries(() => w.hush()); Object.assign(w.canvas.style, {transition: `opacity ${GOES}ms linear`, opacity: 0}); const t = setTimeout(() => this.left?.(), GOES + 30); this.left = () => { clearTimeout(t); this.left = null; w.gone() } }
  ends() { clearTimeout(this.timer); this.left?.(); this.wall?.gone(); this.wall = null; this.stood = false }
}
