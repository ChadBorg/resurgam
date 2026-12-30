// The strip between the row of stones and our keyboard, nine dots high. On the left what brings the buttons back that lie under the keyboard ("Other monitor", "To Game Mode"): Y, and the word is a button, too.
// full: the place at its right end, where one sees how full the Thor is, for with the keyboard open nothing else says it
import {el} from "./dom.js"
import {paint} from "./bones.js"
const dots = (c, d, w, h) => { c.width = w; c.height = h; c.style.width = `calc(${w} * var(--u))`; c.style.height = `calc(${h} * var(--u))`; c.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(d.buffer), w, h), 0, 0); return c }
export class Strip {
  // back: puts the keyboard away
  constructor(back) { const y = paint("k:small_y"); this.full = el("span", {class: "full_"}); this.box = el("div", {class: "strip"}, el("button", {onclick: back}, dots(el("canvas", {"aria-hidden": "true"}), y.d, y.w, y.h), "Buttons"), this.full) }
}
