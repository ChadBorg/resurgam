// A tap on a button always counts. A tap that comes within a tenth of a second after a finger has slid (over the pad, which keeps its slides for itself) reaches the button whole, down and up, and the browser makes no click of it: it takes it for the finger that stops a page still rolling.
// So whoever has seen a whole tap waits a moment for its click, and if none comes it presses the button itself. Should the browser's come after all, it's known by its finger's number and goes nowhere: no tap ever counts twice. A press without a finger (controller, keys, a mouse) isn't touched by any of this.
// How long and how soon is told by the events themselves, so a busy page doesn't make a long press short.
const LATE = 90, LONG = 380, FAR = 10, ROLLED = 200
export function taps(doc = document) {
  const down = new Set(), waits = new Map(), mine = new Set(); let tap = null, rolls = null, rolled = -1e9
  const on = e => e?.closest?.("button, .slot"), listens = (n, f) => doc.addEventListener(n, f, {capture: true, passive: n !== "click"}), drops = () => { tap = null }
  listens("scroll", e => { rolls = e.target; rolled = e.timeStamp })
  listens("pointerdown", p => {
    if (p.pointerType !== "touch") return; if (p.isPrimary) down.clear(); down.add(p.pointerId); if (down.size > 1) return drops()          // two fingers are no tap
    const b = on(p.target), now = p.timeStamp; tap = b && !(now - rolled < ROLLED && rolls.contains(b)) ? {b, id: p.pointerId, x: p.clientX, y: p.clientY, now} : null          // a button in a list that rolls: there the finger really only stops it
  })
  listens("pointermove", p => { if (tap?.id === p.pointerId && Math.hypot(p.clientX - tap.x, p.clientY - tap.y) > FAR) drops() }); for (const n of ["pointercancel", "contextmenu"]) listens(n, p => { down.delete(p.pointerId); drops() })
  listens("pointerup", p => {
    down.delete(p.pointerId); const t = tap; if (t?.id !== p.pointerId) return; drops(); if (p.timeStamp - t.now > LONG || Math.hypot(p.clientX - t.x, p.clientY - t.y) > FAR || on(doc.elementFromPoint(p.clientX, p.clientY)) !== t.b) return
    t.wait = setTimeout(() => { waits.delete(t.id); if (!t.b.isConnected || t.b.disabled || on(doc.elementFromPoint(t.x, t.y)) !== t.b) return; mine.add(t.id); if (mine.size > 8) mine.delete(mine.values().next().value); t.b.click() }, LATE); waits.set(t.id, t)
  })
  listens("click", c => { const t = waits.get(c.pointerId); if (t) { clearTimeout(t.wait); waits.delete(t.id) } if (!mine.delete(c.pointerId)) return; c.stopImmediatePropagation(); c.preventDefault() })
}
