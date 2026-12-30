// The creature of the ring is caught and becomes the gauntlet on his hand, seen from close by: his three heads, both his hands, the book. The drawings are finished pictures (bitten-film.js),
// for every one of them is lit anew. They lie over the cave on a sheet of their own, in dots of the same size, and the cave stands still under it.
// Nobody calls it yet. This is how: const b = new Bitten(cave.c, (...a) => cave.ear.says(...a)); if (await b.ready()) { cave.covers(true); await b.plays(); cave.covers(false) }
// false: it's never begun, its drawings aren't even fetched, and nothing else notices. It has no recordings of its own, they all belong to the cave, the sword and the revolver
export const PLAYS = false
export const W = 248, H = 216, LONG = 398 / 24
// What is heard: [second in which it's asked for, name in heard.js, how loud, side]. What starts softly is asked for a little before its picture
export const CUES = [
  [.42, "wax", .6, -.4], [.66, "wax", .45, -.4], [.88, "strikes", .85, -.4], [.92, "bite", .55, -.4], [.97, "shriek", .7, -.5], [1.27, "wings", .6, -.5], [1.5, "strikes", .45, -.45], [1.75, "choke", .5, -.4],
  [2.08, "strikes", 1, -.35], [2.12, "rips", 1, -.3], [2.12, "bite", 1, -.3], [2.12, "split", .8, -.3], [2.19, "shriek", 1, -.35], [2.4, "cloth", .6, -.1], [2.6, "wet", .6, -.05], [2.72, "cloth", .45, 0], [3.32, "joint5", 1, -.05],
  [3.32, "crack", .6, -.05], [3.36, "shriek", .8, -.2], [3.78, "joint6", 1, 0], [3.78, "crack", .7, 0], [4.02, "joint7", 1, .05], [4.02, "crack", .7, .05], [4.02, "cloth", .6, -.45], [4.02, "split", .8, .05], [4.7, "joint8", .9, 0],
  [4.7, "crack", .8, 0], [4.95, "bite", .9, 0], [4.96, "wet", .7, 0], [5, "shriek", .9, -.2], [5.3, "choke", .45, -.35], [5.58, "strikes", .7, -.35], [5.79, "slam", .8, -.2], [5.84, "rips", .35, -.1], [5.86, "ribs", .8, -.1],
  [6.38, "cloth", .5, .1], [6.46, "split", .6, .05], [6.46, "bite", .55, .05], [6.48, "wet", .6, .05], [6.62, "tear", .25, .45], [6.645, "claws", .75, .45], [6.66, "thud", 1, .45], [6.66, "slam", 1, .4], [6.8, "joint5", 1, 0],
  [6.8, "bite", .7, 0], [6.8, "split", .9, 0], [6.96, "joint6", 1, -.05], [6.96, "split", 1, -.05], [7.08, "joint7", 1, -.1], [7.08, "bite", 1, -.1], [7.08, "split", 1, -.1], [7.44, "strike", .75, -.2], [7.44, "locks", 1, -.15],
  [7.44, "joint8", .7, -.15], [7.44, "bite", .9, -.15], [7.52, "choke", .8, -.35], [7.86, "coils", 1, -.15], [8.2, "ring", .5, -.1], [8.4, "stone", .9, -.15], [8.5, "seal", .7, -.1], [8.51, "set", 1, -.1], [8.56, "split", .9, -.1],
  [9.18, "cloth", .9, -.3], [9.35, "ring", .6, -.4], [10.2, "coils", .5, -.5], [10.43, "set", .8, -.5], [10.48, "locks", 1, -.5], [10.48, "crack", .9, -.5], [10.9, "drop", .6, -.5], [11.24, "huff", 1, .1], [11.79, "drop", .5, -.5],
  [11.86, "cloth", .7, -.4], [12.3, "claws", .5, -.05], [12.31, "thud", .55, -.1], [12.56, "tap", .4, 0], [12.91, "joint6", 1, 0], [12.91, "ring", .7, 0], [13.08, "ribs", .5, 0], [13.5, "joint5", .6, 0], [13.77, "crack", 1, 0],
  [13.78, "locks", 1, 0], [13.78, "joint7", .8, 0], [14.2, "cloth", .5, -.1], [14.6, "page", 1, .1]]
// The packed drawings: how many, how many colours, how long the two rows are, then the moment of each drawing (24 to the second), the colours, the runs (how many dots stay, how many are new) and the new dots
export async function unpacked(text) {
  const z = Uint8Array.from(atob(text), c => c.charCodeAt(0)); return new Uint8Array(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream("deflate"))).arrayBuffer())
}
export class Film {
  constructor(raw) {
    const v = new DataView(raw.buffer, raw.byteOffset), [n, colours, runs] = [0, 4, 8].map(i => v.getUint32(i, true)); this.raw = raw; this.times = Array.from({length: n}, (_, i) => v.getUint16(16 + 2 * i, true)); let q = 16 + 2 * n
    this.list = Uint32Array.from({length: colours}, (_, i) => (255 << 24 | raw[q + 3 * i] << 16 | raw[q + 3 * i + 1] << 8 | raw[q + 3 * i + 2]) >>> 0); q += 3 * colours; this.from = [q, q + runs]; this.rewinds()
  }
  rewinds() { [this.r, this.e] = this.from; this.at = -1 }
  number(row) { const b = this.raw; let i = this[row], n = 0, s = 0; while (b[i] & 128) { n |= (b[i++] & 127) << s; s += 7 } this[row] = i + 1; return n | b[i] << s }
  // Lays the next drawing over the one before
  next(dots) { let k = 0; for (let m = this.number("r"); m > 0; m--) { k += this.number("r"); for (let e = k + this.number("r"); k < e; k++) dots[k] = this.list[this.number("e")] } this.at++ }
  // The drawing that belongs to this moment. Whoever comes late goes through the ones between in one step, so the sound never runs away from it. Gives whether there's something new
  upTo(moment, dots) { let is = false; while (this.at + 1 < this.times.length && this.times[this.at + 1] <= moment) { this.next(dots); is = true } return is }
}
export class Bitten {
  // under: the cave's canvas, it lies exactly over that. says: the cave's ear
  constructor(under, says = () => {}, {clock = () => Shell.clock(), hush = (id, fade) => Shell.hush(id, fade), later = (f, ms) => setTimeout(f, ms), never = id => clearTimeout(id)} = {}) { Object.assign(this, {under, says, clock, hush, later, never}) }
  // Fetches the drawings, about 100 ms. Before that nothing is seen of it. false: it can't be shown, then everything goes on without it
  async ready() { if (!PLAYS) return false; try { this.film ||= new Film(await unpacked((await import("./bitten-film.js")).default)); return true } catch { return false } }
  // Is over when it's over: true if it was seen to its end
  plays() {
    if (!PLAYS || !this.film || this.done) return Promise.resolve(false); const c = this.c = document.createElement("canvas"), f = this.film; c.width = W; c.height = H; const g = c.getContext("2d", {alpha: false}), sheet = g.createImageData(W, H), dots = new Uint32Array(sheet.data.buffer)
    const lies = () => { if (c.style.cssText !== this.under.style.cssText) c.style.cssText = this.under.style.cssText }, t0 = this.clock() + 320; let cue = 0; this.said = []; f.rewinds(); lies(); f.upTo(0, dots); g.putImageData(sheet, 0, 0); this.under.after(c)
    this.unseen = () => { if (document.hidden) this.stop() }; document.addEventListener("visibilitychange", this.unseen)
    const beat = () => {
      const now = this.clock() - t0; while (cue < CUES.length && CUES[cue][0] * 1000 - now < 300) { const [t, name, more, side] = CUES[cue++], id = this.says(name, more, side, t0 + t * 1000); if (id != null) this.said.push(id) }
      if (f.upTo(now * .024, dots)) { lies(); g.putImageData(sheet, 0, 0) } if (now >= LONG * 1000) return this.ends(true)
      this.timer = this.later(beat, Math.max(4, Math.min(((f.times[f.at + 1] ?? LONG * 24) / .024) - now, 80)))
    }
    return new Promise(done => { this.done = done; beat() })
  }
  // Something matters more now: it's gone at once, and so is what's still to be heard of it
  stop() { if (this.done) { for (const id of this.said.slice(-12)) this.hush(id, 200); this.ends(false) } }
  ends(whole) { const d = this.done; this.done = null; this.never(this.timer); document.removeEventListener("visibilitychange", this.unseen); this.c.remove(); this.c = null; this.film.rewinds(); d(whole) }
}
