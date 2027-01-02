// What stands between the bat and our keyboard, nine dots high: on the left what brings all the other buttons back, for with the keyboard open there are none. A low stone that says so, and beside it Y while that is the controller's key for it (hands.js). Nothing else: whoever types wants to see keys
import {el} from "./dom.js"
import {paint} from "./bones.js"
const dots = (c, d, w, h) => { c.width = w; c.height = h; c.style.width = `calc(${w} * var(--u))`; c.style.height = `calc(${h} * var(--u))`; c.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(d.buffer), w, h), 0, 0); return c }
export class Strip {
  // back: puts the keyboard away. The stone itself is one of the page's (hands.js, laid)
  constructor(back) { const y = paint("k:small_y"); this.y = el("span", {class: "y_"}, dots(el("canvas", {"aria-hidden": "true"}), y.d, y.w, y.h)); this.back = el("button", {onclick: back}, this.y, el("em", {}, "More buttons")); this.box = el("div", {class: "strip"}, this.back) }
  // What the shell says of the look: as an Xbox controller its Y belongs to the game
  says(s) { this.y.hidden = s.hand !== "mouse" }
}
