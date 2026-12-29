// How many pictures a second both pages get, side by side: node rate.mjs UI. Only when they are about the same do the other checks say anything about movement
import {launch, wait} from "./pair.mjs"
let bad = 0
for (const how of process.argv[3] === "both" ? [{windows: false}, {windows: true}] : [{windows: true}]) {
  const L = await launch(process.argv[2], how), w = await L.open({}); await wait(1500)
  const rate = p => p.evaluate(() => new Promise(done => { let n = 0, k = 0, t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else done([Math.round(n / 3), Math.round(k / 3), document.hidden, document.visibilityState]) }; requestAnimationFrame(f); const g = () => { k++; if (performance.now() - t0 < 3000) setTimeout(g, 10) }; g() }))
  const [a, b] = await Promise.all([rate(w.top), rate(w.low)]), ok = b[0] > 20 && b[1] > 40 && a[0] > 20 && !b[2] && !a[2]; if (!ok && how.windows) bad++; console.log(`${ok ? "ok    " : "slow  "}${JSON.stringify(how)} above ${a.join(" ")}, below ${b.join(" ")} (pictures and timers a second, hidden)`); await w.close(); await L.close()
}
process.exit(bad ? 1 : 0)
