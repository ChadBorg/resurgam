// The strip between the row of stones and our keyboard, nine dots high. On the left what brings the buttons back that lie under the keyboard: Y, or a finger on the low stone beside it. The stone says what one would look for there, or nobody would guess that there's more.
// full: the place at its right end, where one sees how full the Thor is, for with the keyboard open nothing else says it
import {el} from "./dom.js"
import {paint} from "./bones.js"
const dots = (c, d, w, h) => { c.width = w; c.height = h; c.style.width = `calc(${w} * var(--u))`; c.style.height = `calc(${h} * var(--u))`; c.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(d.buffer), w, h), 0, 0); return c }
export class Strip {
  // back: puts the keyboard away. The stone itself is one of the page's (hands.js, laid)
  constructor(back) { const y = paint("k:small_y"); this.word = el("em"); this.back = el("button", {onclick: back}, el("span", {class: "y_"}, dots(el("canvas", {"aria-hidden": "true"}), y.d, y.w, y.h)), this.word); this.full = el("span", {class: "full_"}); this.box = el("div", {class: "strip"}, this.back, this.full) }
  // What the shell says of the look: where the button leads that lies under the keyboard
  says(s) { this.word.textContent = s.see === "box" ? "Other monitor and more" : s.to === "game" ? "Game Mode and more" : s.to ? "Desktop and more" : "More buttons" }
}
