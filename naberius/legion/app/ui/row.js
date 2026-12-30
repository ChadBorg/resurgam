// What was sent and hasn't begun yet. The PC takes a hundred at once and 300 waiting at most, so it goes in hundreds, and the next hundred when fewer than a hundred are open.
// It belongs to neither the files nor the cave: the two take turns in this page, and what waits here goes on all the same.
// The shell lays a copy of it by: when this page ends or the app does, the next page goes on with it.
// Each hundred has a number of its own and keeps it until the PC has answered: the same number twice is the same copy, so an answer that gets lost on the way doubles nothing.
const runs = j => j.state === "going" || j.state === "waiting", number = () => [...crypto.getRandomValues(new Uint8Array(8))].map(b => b.toString(16).padStart(2, "0")).join("")
const same = (a, b) => a && a.to === b.to && a.some.length === b.some.length && a.some.every((x, i) => x.at === b.some[i].at), asks = o => Shell.copy(o.some.map(x => x.at), o.to, o.id)
let told = null, laid = "", busy = false, timer = 0, unsure = null, orders = [], owed = [], hunt = 0, looks = 0, hunting = false, heard = 0
// Stopped has to hold, also when the line breaks at that moment. owed: copies the PC hasn't heard it of. orders: what the PC may have been asked for, only its answer never came. It's told as soon as it can be reached, for two minutes, every two seconds
const later = () => { looks = 60; clearTimeout(hunt); hunt = setTimeout(hunts, 2000) }, live = id => Shell.copies().some(j => j.id === id && runs(j))
const hunts = async () => {
  if (hunting) return; hunting = true
  try { if (Shell.state().online) {
    const ids = owed; owed = []; await ends(ids)
    for (const o of [...orders]) {
      let r = await Shell.stop(o.id, true), done = !!r.ids           // stopped, or it will be as soon as it gets there
      if (!done && r.status && Shell.copies().some(j => j.id === o.id)) { r = await asks(o); done = r.status === 200; if (done) await ends(r.copies.map(c => c.id)) }         // an older PC: when it turns up
      if (done) orders = orders.filter(x => x !== o)
    }
  } } finally { hunting = false }
  clearTimeout(hunt); if (!owed.length && !orders.length || --looks < 1) { owed = []; orders = [] } else hunt = setTimeout(hunts, 2000)
}
// What was asked for in one go is stopped in one go, by any one of its copies. An older PC only stops the one: then six at once
const ends = async ids => {
  for (let left = ids.filter(live), n = 1; left.length;) {
    const some = left.slice(0, n), got = await Promise.all(some.map(id => Shell.stop(id, true))), gone = new Set(got.flatMap(r => r.ids || [])), lost = some.filter((id, i) => got[i].status === 0)
    left = left.slice(n).filter(id => !gone.has(id) && live(id)); if (lost.length) { owed.push(...lost, ...left); return later() }
    n = gone.size > 1 ? 1 : 6
  }
}
export const row = {
  list: [],                                             // {at, to, size, id}. id: the number the PC has been asked for it under
  order: null,                                          // {id, to, some, off}: what the PC was asked for and hasn't answered yet. off: stopped meanwhile
  page: null,                                           // the files, if they stand here just now: they hear how it goes
  get untold() { return told },                         // [words, how many]: what didn't begin while nobody was there to hear it
  set untold(w) { told = w; row.keep() },
  // Every time something of it has changed: together what goes to the same place and was asked for in one go, or a thousand files would say the same a thousand times
  keep() {
    const sets = []; let g = null; for (const x of row.list) { if (!g || g.to !== x.to || g.id !== x.id) sets.push(g = {to: x.to, id: x.id, files: []}); g.files.push(x.at, x.size || 0) }
    const words = sets.length || told ? JSON.stringify({sets, told}) : ""; if (words !== laid) Shell.row?.(laid = words)
  },
  // What another page left behind, or this app when it ended. An order whose answer never came is asked for under its old number, so nothing of it comes twice
  async back() {
    const old = (await Shell.rows?.())?.rows || [], some = [], said = []; for (const words of old) try { const r = JSON.parse(words); for (const g of r.sets) for (let i = 0; i < g.files.length; i += 2) some.push({at: g.files[i], to: g.to, size: g.files[i + 1], id: g.id}); if (r.told) said.push(r.told) } catch { /* nobody can read that any more */ }
    if (!old.length) return; row.list = row.list.concat(some); laid = null; row.keep(); for (const w of said) row.refused(...w)
    if (some.length) { if (row.page) row.page.calm = performance.now() + 3000; row.page?.say(some.length === 1 ? "1 copy was still waiting for its turn. It goes on." : `${some.length.toLocaleString("en-US")} copies were still waiting for their turn. They go on.`); row.page?.badges(); row.page?.burnt(); if (!row.page) Shell.tell({row: row.list.length}); row.pour() }
  },
  refused(words, n) { if (row.page) row.page.refused(words, n); else if (!Shell.tell({refused: [words, n]})) row.untold = [words, n] },
  // Nothing of it comes any more, also what is just being asked for. ids: copies that run already and are to stop as well
  stop(ids = []) { row.list = []; row.keep(); const o = row.order; if (o) { o.off = true; if (busy) Shell.stop(o.id, true); else row.leaves(o) } return ends(ids) },
  leaves(o) { row.order = null; orders.push(o); later() },
  // The line is there again, or something moves
  heard() { if ((orders.length || owed.length) && !hunting && Shell.state().online && performance.now() - heard > 500) { heard = performance.now(); looks++; hunts() } },
  // first: straight from copy(), which then says itself what didn't work
  async pour(first) {
    if (!Shell.state().linked && !first) { if (row.list.length) { row.list = []; row.order = null; row.keep(); row.page?.badges(); row.page?.burnt() } return }          // the PC it was meant for has forgotten this app
    if (busy) return; const id = row.list[0]?.id; if (!row.order && id) row.order = {id, to: row.list[0].to, some: row.list.filter(x => x.id === id)}
    let o = row.order; const there = o && Shell.copies().some(j => j.id === o.id), open = row.page ? row.page.open_().length : Shell.copies().filter(runs).length; if (!there && (!row.list.length || open >= 100)) return
    if (!o) { const to = row.list[0].to, some = []; for (const x of row.list) { if (x.to !== to || x.id || some.length === 100) break; some.push(x) } o = row.order = {id: number(), to, some}; if (same(unsure, o)) { o.id = unsure.id; o.anew = true } unsure = null; for (const x of some) x.id = o.id }
    row.keep()
    busy = true; let r; try { r = await asks(o) } finally { busy = false }
    if (o.off) { if (r.status === 200) { row.order = null; ends(r.copies.map(c => c.id)) } else if (r.status === 0) row.leaves(o); else row.order = null; if (row.list.length) row.pour(); return r }
    if (r.status === 429 || r.problem === "busy" || r.problem === "many" && r.status !== 200 || r.status === 0 && !first) { clearTimeout(timer); timer = setTimeout(() => row.pour(), 2000); return {...r, later: true} }
    row.order = null
    if (r.status !== 200) {
      if (r.status === 0) unsure = o          // sent once more by hand it's still the same
      if (!first) { const n = row.list.filter(x => x.to === o.to).length; row.list = row.list.filter(x => x.to !== o.to); row.keep(); row.page?.burnt(); row.refused(r.words || "That didn't work.", n); row.pour() }
      return r
    }
    row.list = row.list.filter(x => !o.some.includes(x)); row.keep()
    // Sent by hand once more, and the PC had it all along: what was stopped or failed since begins again, the others don't come twice
    const now = c => Shell.copies().find(j => j.id === c.id) || c; if (o.anew) for (let i = 0, all = r.copies.filter(c => /stopped|failed/.test(now(c).state)); i < all.length; i += 6) await Promise.all(all.slice(i, i + 6).map(c => Shell.again(c.id)))
    for (const c of r.copies) if (runs(now(c))) row.page?.copied(c); row.pour(); return r
  }
}
