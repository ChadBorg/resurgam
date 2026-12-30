// The brick wall (behind.js) on the lower page. It's there as long as another device's screen is looked at, stands before the cave and under the buttons, and goes with the look. While it stands there nobody sees him, so his clock rests.
import {Behind} from "./behind.js"
import {NOTE, LIST} from "./charms.js"
import {slip, tries} from "./dom.js"
// Whether the lower page has this wall at all. false: his cave stays behind the buttons, nothing of the wall is fetched, drawn or heard
export const PLAYS = true
const COMES = 420, GOES = 300, BITE = 4          // ms: how long it takes to come up and to go, and how long at most it paints in one piece meanwhile
export class Walled {
  constructor(cave) {
    this.cave = cave; const h = this.hands = cave.hands; this.help = [true, NOTE]; h.covers = on => { this.keys = on; this.wall?.sleeps(on); this.covers() }          // the keyboard lies over the wall as well
    h.helps = (on, wide) => { this.help = [on, wide ? LIST : NOTE]; this.wall?.helps(...this.help) }; h.touches = () => this.wall?.touched()
  }
  // The cave is covered by the wall or by the keyboard. It's told only when that changes
  covers() { const on = !!(this.keys || this.whole); if (on === !!this.did) return; this.did = on; this.cave.covers(on) }
  // What the shell says of the look, before the buttons are laid: so the wall lies under them
  sight(s) {
    if (!PLAYS || s.state !== "on" && s.state !== "again") return this.goes(); this.head = s.see === "go" ? "go" : "box"; const ear = this.cave.ear; if (ear) ear.wall = s.sound === false          // while the sound of over there plays, nothing is heard of it
    if (!this.wall) { this.left?.(); const w = this.wall = new Behind(this.cave.root); w.helps(...this.help); w.onStrike = (...a) => this.cave.ear?.strikes(...a); w.fails = slip; Object.assign(w.canvas.style, {opacity: 0, transition: `opacity ${COMES}ms linear`}); this.fits(); this.paints(w, w.ready()) }
    this.wall.plays(s.where === "game" || !!s.plays || this.cave.heat > 1 || this.cave.low)
  }
  // The words of the page that stand on its paper. The hands make them anew with every look. Until the paper hangs there they aren't seen: nobody can read them on his coat
  words(e) { const w = this.wall; this.said = e || null; if (!w) return; w.words = this.said; if (e && !w.lay) e.style.visibility = "hidden" }
  // The same place and the same size as the cave: one dot of it is one dot of his
  fits() { const c = this.cave.c.style; if (this.wall) for (const k of ["left", "bottom", "width", "height"]) this.wall.canvas.style[k] = c[k] }
  paints(w, all) {
    this.timer = setTimeout(() => {
      if (this.wall !== w) return; const t = performance.now(); try { do { if (all.next().done) { if (this.held) return Object.assign(w.canvas.style, {transition: "", opacity: 1}); w.canvas.style.opacity = 1; w.shows({head: this.head}); this.timer = setTimeout(() => { this.whole = true; this.covers() }, COMES + 30); return } } while (performance.now() - t < BITE) } catch (e) { slip(e); return this.goes() } this.paints(w, all)
    }, 1)
  }
  // Somebody else brings the wall in (the chop down the middle). holds(), before the look begins: once painted it stands there whole and still, without coming up slowly, and none of its own life begins. While the gap opens call wall.glows({left, right, heat}), and at the end lets(): from then on it lives. cut: the line of the blade, it closes with blood
  holds() { this.held = true }
  get ready() { return !!this.wall?.lay }
  lets(cut = null) { this.held = false; const w = this.wall; if (!w?.lay || w.lives) return; w.glows(null); w.shows({cut, head: this.head}); this.whole = true; this.covers() }
  goes() { const w = this.wall; if (!w) return; clearTimeout(this.timer); this.wall = null; this.whole = this.held = false; this.covers(); w.words = null; if (this.said) this.said.style.visibility = ""; tries(() => w.hush()); Object.assign(w.canvas.style, {transition: `opacity ${GOES}ms linear`, opacity: 0}); const t = setTimeout(() => this.left?.(), GOES + 30); this.left = () => { clearTimeout(t); this.left = null; w.gone() } }
  ends() { clearTimeout(this.timer); this.left?.(); this.wall?.gone(); this.wall = null }
}
