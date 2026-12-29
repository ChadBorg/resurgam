// What lies over the big screen while set "a" has it: nothing gets through to the names below, and they stay exactly as they are. Questions and errors stand in front of it.
import {el} from "../dom.js"
export class Lid {
  constructor(main) { this.m = main; this.on = false; this.e = el("div", {id: "rare"}); Object.assign(this.e.style, {inset: "0", zIndex: 4, touchAction: "none", overflow: "hidden"}); for (const n of ["pointerdown", "pointerup", "pointermove", "click", "touchstart", "touchmove", "touchend", "wheel", "contextmenu"]) this.e.addEventListener(n, e => { e.stopPropagation(); if (e.cancelable) e.preventDefault() }, {passive: false}) }
  locks() { if (this.on) return; this.on = true; this.m.top.append(this.e) }
  opens() { if (!this.on) return; this.on = false; this.e.remove(); this.e.replaceChildren() }
}
