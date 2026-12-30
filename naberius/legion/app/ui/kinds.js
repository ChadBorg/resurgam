// Small signs in blocks, 11 by 11: # ink, + in the colour of the device, - dim ink. And how sizes and times are said.
export const SIGN = {
  closed: ["....-......", ".....-.....", "....-......", "...........", ".....+.....", "...#####...", "...#---#...", "...#---#...", "...#---#...", "...#---#...", "..#######.."],
  torn: ["...........", "##.........", "-###.......", "#.-##.-....", ".##..#.....", "...#..-.#..", "......#..##", ".....-.##-#", ".......####", ".........##", "..........."],
  folder: ["...........", ".####......", "#----#####.", "#---------#", "###########", "#.........#", "#....+....#", "#...+.+...#", "#....+....#", "#.........#", "###########"],
  picture: ["...........", "###########", "#.........#", "#......++.#", "#......++.#", "#..-......#", "#.---..-..#", "#-----.---#", "#---------#", "###########", "..........."],
  video: ["###########", "#.#.#.#.#.#", "###########", "#...+.....#", "#...++....#", "#...+++...#", "#...++....#", "#...+.....#", "###########", "#.#.#.#.#.#", "###########"],
  sound: [".....####..", ".....#..##.", ".....#...#.", ".....#...#.", ".....#.....", ".....#.....", "..+++#.....", ".+++++.....", ".+++++.....", "..+++......", "..........."],
  text: [".########..", ".#......#..", ".#.----.#..", ".#......#..", ".#.----.#..", ".#......#..", ".#.---..#..", ".#......#..", ".#...++.#..", ".########..", "..........."],
  document: [".#######...", ".#.....##..", ".#.....###.", ".#.---...#.", ".#.......#.", ".#.-----.#.", ".#.......#.", ".#.---++.#.", ".#....++.#.", ".#########.", "..........."],
  archive: ["...........", ".#########.", "##.......##", "#..-----..#", "###########", "#....#....#", "#...+++...#", "#...+++...#", "#.........#", "###########", "..........."],
  program: ["...#####...", "..#.....#..", ".#..+.+..#.", ".#.+...+.#.", ".#...+...#.", ".#.+...+.#.", ".#..+.+..#.", "..#.....#..", "...#####...", "...........", "..........."],
  disk: ["..#######..", "..#.....##.", "..#.#.#..#.", "..#.#.#..#.", "..#......#.", "..#......#.", "..#..++..#.", "..#.++++.#.", "..#..++..#.", "..########.", "..........."],
  other: ["....###....", "..##...##..", ".#..---..#.", ".#.-...-.#.", ".#.....-.#.", ".#...--..#.", ".#.......#.", "..#..+..#..", "...##.##...", ".....#.....", "..........."],
  // the usual folders behind their own doors
  Desktop: ["###########", "#.........#", "#.++...++.#", "#.++...++.#", "#.........#", "#.++......#", "#.++......#", "#.........#", "###########", "....###....", "..#######.."],
  Downloads: [".....+.....", ".....+.....", ".....+.....", "...+.+.+...", "....+++....", ".....+.....", "#.........#", "#.........#", "#---------#", "###########", "..........."],
  Documents: ["...#######.", "...#.....##", ".#######..#", ".#.....##.#", ".#.---..#.#", ".#......#.#", ".#.-----#.#", ".#......###", ".#.--++.#..", ".########..", "..........."],
  Pictures: ["###########", "#.........#", "#..#####..#", "#.#..+..#.#", "#.#.+++.#.#", "#.#..+..#.#", "#..#####..#", "#.........#", "###########", ".#.......#.", "..........."],
  Videos: ["..#.....#..", "...#...#...", "###########", "#.........#", "#...+.....#", "#...+++...#", "#...+.....#", "#.........#", "###########", "...........", "..........."],
  Music: ["...#######.", "...#.....#.", "...#######.", "...#.....#.", "...#.....#.", "...#.....#.", ".+++...+++.", "++++..++++.", "++++..++++.", ".++....++..", "..........."],
  every: ["##.##.##.##", "##.##.##.##", "...........", "##.##.##.##", "##.##.##.##", "...........", "##.##.++.##", "##.##.++.##", "...........", "##.##.##.##", "##.##.##.##"],
  ledger: [".#########.", "#.........#", "#.--------#", "#.........#", "#.-----++.#", "#......++.#", "#.--------#", "#.........#", "#.-----...#", "#.........#", ".#########."],
  box: ["#..#####..#", "##.......##", "..#######..", ".#.......#.", ".#+++++++#.", ".#.......#.", ".#.......#.", "..#.....#..", "...#####...", "..#.#.#.#..", ".#########."],
  search: ["..####.....", ".#....#....", "#......#...", "#..++..#...", "#..++..#...", "#......#...", ".#....#....", "..####.#...", "......###..", ".......###.", "........##."],
  gear: ["....###....", ".##.#.#.##.", ".#.......#.", "...#####...", "##.#...#.##", "#..#.+.#..#", "##.#...#.##", "...#####...", ".#.......#.", ".##.#.#.##.", "....###...."],
  tick: ["...........", ".........##", "........##.", ".......##..", "......##...", "##...##....", ".##.##.....", "..###......", "...#.......", "...........", "..........."]}
const MONTH = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
export const size = n => n == null || n < 0 ? "" : n < 1000 ? n + " B" : n < 1e6 ? Math.max(1, Math.round(n / 1e3)) + " KB" : n < 1e9 ? (n / 1e6).toFixed(n < 1e7 ? 1 : 0) + " MB" : n < 1e12 ? (n / 1e9).toFixed(n < 1e11 ? 1 : 0) + " GB" : (n / 1e12).toFixed(1) + " TB"
const two = n => String(n).padStart(2, "0")
// A time that isn't there, or isn't one, gives no words: a list must never stumble over it
const at = t => { const d = new Date(t == null ? NaN : t * 1000); return isNaN(d) ? null : d }
// As the owner reads it: 9:14 AM, 12:12 AM, 2:20 PM. AM and PM never stand alone on the next line
export const twelve = (h, m) => `${h % 12 || 12}:${two(m)}\u00a0${h < 12 ? "AM" : "PM"}`
// How a battery is, in one word, for whoever draws it: "charging": current goes in. "resting": none does, off the charger or on it, because it's full or held at its limit. "unknown": it's away, or its Legion is older than 1.4.0 and doesn't say.
// Of a device as the PC tells it, or of what this one feels itself (Shell.onSense)
export const power = d => d?.charging === true ? "charging" : d?.charging === false ? "resting" : "unknown"
export const clock = t => { const d = at(t); return d === null ? "" : twelve(d.getHours(), d.getMinutes()) }
export const day = (t, now = Date.now() / 1000) => { const d = at(t), n = new Date(now * 1000), from = k => new Date(n.getFullYear(), n.getMonth(), n.getDate() + k) / 1000; if (!d) return ""; if (t >= from(0) && t < from(1)) return "today"; if (t >= from(-1) && t < from(0)) return "yesterday"; return MONTH[d.getMonth()].slice(0, 3) + " " + d.getDate() + (d.getFullYear() === n.getFullYear() ? "" : ", " + d.getFullYear()) }
export const long = t => { const d = at(t); return d === null ? "" : `${MONTH[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}, ${clock(t)}` }
export const brief = t => { const d = at(t), now = new Date(); return d === null ? "" : `${MONTH[d.getMonth()].slice(0, 3)} ${d.getDate()}${d.getFullYear() === now.getFullYear() ? "" : " " + d.getFullYear()}, ${clock(t)}` }
export const month = t => { const d = at(t); return d === null ? "" : MONTH[d.getMonth()] + " " + d.getFullYear() }
export const left = s => s < 60 ? Math.max(1, Math.round(s)) + " s left" : s < 3600 ? Math.round(s / 60) + " min left" : (s / 3600).toFixed(1) + " h left"
export const count = (n, one, many = one + "s") => (n === 1 ? "1 " + one : n.toLocaleString("en-US") + " " + many)
// The end of a name is always to be seen: "Holiday in the mou…tains.mp4"
export const ends = name => { const c = [...name], k = c.length > 14 ? Math.min(9, Math.max(6, c.length - c.lastIndexOf(".") + 2)) : 0; return [c.slice(0, c.length - k).join(""), c.slice(c.length - k).join("")] }
export const KIND = {folder: "Folder", picture: "Picture", video: "Video", sound: "Sound", text: "Text", document: "Document", archive: "Packed files", program: "Program", disk: "Disk", other: "File"}
export const MANY = {folder: "folders", picture: "pictures", video: "videos", sound: "sound files", text: "text files", document: "documents", archive: "packed files", program: "programs"}
