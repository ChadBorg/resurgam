// What may stand beside what, where the signs of his writing change by themselves (spell.js). Each sign alone is harmless, and a word's own row was looked at by helpers that were told nothing (spell/pairs.mjs). A dealt row
// is looked at by nobody. So nothing is dealt that could be taken for something, read from the left or from the right. A sign goes by the letter it stands for.
const RINGS = "cdemoxz", TALL = "ijl"
// What the helpers who were asked saw in each sign when it's taken for one of our own letters or numbers: everything from five in a hundred on
const LIKE = {a: "y4", b: "uw", c: "c29", d: "da4", e: "bt6", f: "nfr7", g: "7tvy", h: "4ef31", i: "tl1i", j: "1lij", k: "xk", l: "elif1", m: "uvj6o", n: "a4r", o: "kc", p: "fkrtpy", q: "phb", r: "19qn", s: "tclu", t: "lc1", u: "iltecz", v: "vy7", w: "nmtw", x: "i8ho", y: "47f9q", z: "ad6g"}
// Rude words, and numbers that mean something bad. Written so that nobody has to read them here: each letter thirteen further on
const BAD = "gvg phy yhy xhg sh spx xxx nff phz xhz phag xhag snt avt frk cvf crr cbb qvx qvp qlx xbx pbx pbpx phx svp svx uhe nef nany nahf gjng fyhg pyvg xyvg fuvg qvr xvy encr urvy uh uu anmv xlf xvx xlx pbba ubzb ubr gneq int chg pba jgs wrj tnf uvi oht 14 18 88 69 666 911 1488".split(" ").map(w => w.replace(/[a-z]/g, c => String.fromCharCode((c.charCodeAt(0) - 84) % 26 + 97)))
// Two groups that never stand side by side, whichever comes first. The first three are Hebrew: names nobody plays with
const APART = [["adknz", "s"], ["j", "fhmwy"], ["bw", "f"], ["oy", "cst"], ["a", "c"], ["k", "ct"], ["ilpq", "pq"]]          // aleph and lamed; yod or vav and he; shin and dalet; a hammer and a sickle, twice; a star and a crescent; what's taken for real runes
const two = (a, b) => a !== b && !(RINGS.includes(a) && RINGS.includes(b)) && !APART.some(([x, y]) => x.includes(a) && y.includes(b) || x.includes(b) && y.includes(a))
// May the sign at i stand where it stands? row: letters; anything else is a gap. Only what the one at i has a part in: the rest has been asked before, or it's the word's own
export const fine = (row, i) => {
  const at = k => row[k] >= "a" && row[k] <= "z" ? row[k] : "", me = at(i), l = at(i - 1), r = at(i + 1), ll = l && at(i - 2), rr = r && at(i + 2)
  if (l && !two(l, me) || r && !two(me, r)) return false
  for (const [a, b, c] of [[ll, l, me], [l, me, r], [me, r, rr]]) if (a && b && c && (a === c || RINGS.includes(a) && RINGS.includes(c) || TALL.includes(a) && TALL.includes(b) && TALL.includes(c))) return false          // two eyes and a nose; a row of strokes, as if somebody counted
  return !BAD.some(w => { for (let k = i - w.length + 1; k <= i; k++) { let n = 0; while (n < w.length && LIKE[at(k + n)]?.includes(w[n])) n++; if (n === w.length) return true } return false })
}
// Does a sign fit into the place of a letter? Both as parts of the height of the writing. A narrow one is drawn up to WIDER as wide; one that would still leave a hole, or crowd its neighbours, doesn't
export const WIDER = 1.15, fits = (place, sign) => sign <= place + .026 && Math.min(sign * WIDER, place) >= place * .73
