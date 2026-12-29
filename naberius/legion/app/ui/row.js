// What was sent and hasn't begun yet. The PC takes a hundred at once and 300 waiting at most, so it goes in hundreds, and the next hundred when fewer than a hundred are open.
// It belongs to neither the files nor the cave: the two take turns in this page, and what waits here goes on all the same.
import {count} from "./kinds.js"
const runs = j => j.state === "going" || j.state === "waiting"
let busy = false, timer = 0
export const row = {
  list: [],                                             // {at, to, size}
  page: null,                                           // the files, if they stand here just now: they hear how it goes
  untold: "",                                           // what went wrong while nobody was here to hear it
  says(words) { if (row.page) row.page.say(words, true); else row.untold = words },
  // first: straight from copy(), which then says itself what didn't work
  async pour(first) {
    const open = row.page ? row.page.open_().length : Shell.copies().filter(runs).length; if (busy || !row.list.length || open >= 100) return
    const to = row.list[0].to, some = []; for (const x of row.list) { if (x.to !== to || some.length === 100) break; some.push(x) }
    busy = true; let r; try { r = await Shell.copy(some.map(x => x.at), to) } finally { busy = false }
    if (r.status === 429 || r.problem === "busy" || r.problem === "many" && r.status !== 200 || r.status === 0 && !first) { clearTimeout(timer); timer = setTimeout(() => row.pour(), 2000); return {...r, later: true} }
    if (r.status !== 200) {
      if (!first) { const n = row.list.filter(x => x.to === to).length; row.list = row.list.filter(x => x.to !== to); row.page?.burnt(); row.says(`${r.words || "That didn't work."} ${count(n, "copy", "copies")} didn't begin.`); row.pour() }
      return r
    }
    row.list = row.list.filter(x => !some.includes(x)); for (const c of r.copies) row.page?.copied(c); row.pour(); return r
  }
}
