// eaten.mjs UI: how the screen burns away once he has cleft it. Whatever body stands there and wherever its head is, he goes last, and the last of him is his eye
const U = process.argv[2], {Eaten, W, H, GONE, BARE, SPLITS} = await import(U + "/eaten.js"), wrong = [], want = (what, ok, is) => { if (!ok) wrong.push(what + (is === undefined ? "" : ": " + JSON.stringify(is))) }
const RED = (0xff000000 | 73 << 16 | 47 << 8 | 255) >>> 0, FUR = 0xff241a18, ROOM = 0xff182850, N = Math.ceil(GONE)
for (const [name, x, y, eyes] of [["on the right", 180, 110, [[-30, 0, 2], [-9, 2, 3], [9, 2, 4], [30, 0, 2]]], ["on the left", 60, 80, [[-20, 0, 4], [0, 4, 3], [24, 0, 3]]], ["far up, with one eye", 124, 40, [[0, 0, 4]]]]) {
  const from = new Uint32Array(W * H).fill(ROOM), over = new Uint32Array(W * H), e = new Eaten(), big = eyes.reduce((a, b) => b[2] > a[2] ? b : a), eye = [x + big[0], y + big[1]]
  for (const _ of e.ready());
  for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) if (Math.hypot(X - x, (Y - y) * 1.2) < 40 || Math.abs(X - x) < 34 && Y > y) over[Y * W + X] = FUR
  for (const [a, b, r] of eyes) for (let Y = -r; Y <= r; Y++) for (let X = -r; X <= r; X++) if (Math.hypot(X, Y) <= r) over[(y + b + Y) * W + x + a + X] = RED
  const draws = n => { const to = new Uint32Array(W * H); e.paint(n, from, to, over); return to }, seen = to => { const l = []; for (let i = 0; i < to.length; i++) if (to[i] >>> 24) l.push([i % W, Math.floor(i / W), to[i]]); return l }
  const reds = to => seen(to).filter(d => d[2] === RED).length; want(`${name}: the blade is through, and he's whole`, reds(draws(0)) >= reds(over), [reds(draws(0)), reds(over)])
  // the half he stands on has sunk a little by then, and he with it
  const last = []; for (let n = BARE; n < N; n++) { const l = seen(draws(n)); if (l.length) last.push([n, l]) }
  const [n, l] = last.at(-1) || [0, []]; want(`${name}: something of him is there almost to the end`, n >= N - 4, n); want(`${name}: the last of him is small`, l.length > 0 && l.length < 30, l.length); want(`${name}: it's his eye, in his red`, l.some(d => d[2] === RED)); const [ax, ay] = [Math.ceil(e.apart(n, 170) / 2), e.drops(n, 1, 160)]; want(`${name}: where his eye is by then, no more than six dots off`, l.every(d => Math.abs(d[0] - eye[0] - ax) <= 6 && Math.abs(d[1] - eye[1] - ay) <= 6), [l.map(d => d.slice(0, 2)), eye, ax, ay])
  const end = seen(draws(BARE + 4)).filter(d => d[2] === RED), wide = end.length ? Math.max(...end.map(d => d[0])) - Math.min(...end.map(d => d[0])) : 0; want(`${name}: his other eyes have closed by then`, end.length > 0 && wide <= 2 * big[2], wide); want(`${name}: then nothing is left`, !seen(draws(N)).length && !seen(draws(N + 3)).length)
}
want("what is heard of it comes in its order, the blow first and loudest", SPLITS[0].n === 0 && SPLITS.every((s, i) => !i || s.n > SPLITS[i - 1].n && s.v <= SPLITS[0].v) && SPLITS.at(-1).n < GONE, SPLITS)
if (wrong.length) { console.log("WRONG, the picture that burns away:\n  " + wrong.join("\n  ")); process.exit(1) }
console.log("the picture that burns away: he goes last, and the last of him is his eye")
