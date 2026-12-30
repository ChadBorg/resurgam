// A rare one that is none, for the tests of what all of them share: it counts, and both screens show the number of the moment as a colour. Not in the APK.
const LONG = 96, tint = n => `rgb(${n % 251}, ${n * 7 % 251}, ${n * 31 % 251})`
class Half {
  constructor(put) { this.c = document.createElement("canvas"); this.c.id = "try"; this.c.width = this.c.height = 4; Object.assign(this.c.style, {position: "absolute", inset: "0", width: "100%", height: "100%", zIndex: 1}); this.put = put; window.tries = window.tries || []; this.log = []; window.tries.push(this.log) }
  *makes() { for (let i = 0; i < 40; i++) { const t = performance.now(); while (performance.now() - t < 1); yield } }
  paint(n) { if (!this.c.isConnected) this.put(this.c); const g = this.c.getContext("2d"); g.fillStyle = tint(n); g.fillRect(0, 0, 4, 4); this.log.push([n, performance.timeOrigin + performance.now()]) }
}
class Above extends Half { constructor(main, lid) { super(c => lid.e.append(c)) } step(n) { this.n = n; return n >= LONG } leaves() { window.left = "whole" } drops() { window.left = "dropped" } }
class Below extends Half {
  constructor(cave) { super(c => cave.root.append(c)); this.cave = cave } *play() { while (this.n < LONG) yield 1 } n = 0; step(n) { this.n = n } leaves() { this.c.remove(); window.left = "whole"; return {paint(stage, s, draw) { window.traced = (window.traced || 0) + 1; draw(stage, s) }, drops() { window.traceGone = true }} } drops() { this.c.remove(); window.left = "dropped" } touched() { window.felt = (window.felt || 0) + 1 }
}
export default {Above, Below}
// An errand as the PC tells it: Box.view and Box.question in tools/legion.py. pages.mjs reads there whether every name is still the same
export const errand = more => ({id: "e9", words: "Make a playlist out of the music folder", from: "thor", to: ["thor"], sure: false, state: "waiting", made: Date.now() / 1000 - 3600, begun: null, ended: null, doing: "", question: null, answer: "", problem: "", seen: [], until: null, strange: [], files: [], before: 0, ...more})
export const asks = more => errand({state: "asking", question: {id: "q9", what: "Shall I replace it?", detail: "There is a playlist with that name already.", at: ["thor"], time: Date.now() / 1000, ...more}})
