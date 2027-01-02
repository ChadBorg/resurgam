// Our keyboard for the text fields of our own pages: a search, a new folder, an errand. Android's has no way into Legion any more (Screen.java), so this one types.
// Who has both screens reads above and types below: the page with the field asks the other one for the board (Pen), that one lays it over the cave and tells what is pressed (Desk). Where there's only one page it lies at the foot of that one, and the card makes room.
// Nothing that is typed is kept or written down anywhere.
import {el} from "./dom.js"
import {Board} from "./board.js"
import {Typing} from "./typing.js"
// What a key types into a field, by its number and with Shift. What isn't here isn't meant for a field
const PLAIN = {57: "  ", 51: ",<", 52: ".>"}; "1234567890".split("").forEach((c, i) => (PLAIN[2 + i] = c + "!@#$%^&*()"[i])); for (const [row, n] of [["qwertyuiop", 16], ["asdfghjkl", 30], ["zxcvbnm", 44]]) row.split("").forEach((c, i) => (PLAIN[n + i] = c + c.toUpperCase()))
const BACK = 14, ENTER = 28, ESC = 1, HOLDS = [29, 56, 125], FIRST = 400, NEXT = 50          // ms: how long a key is held before it goes on by itself, and how quickly then
export class Desk {
  // steer: key(code, down) and text(words), as Shell.steer has them. away: its own key puts it away
  constructor(host, steer, away) { this.box = el("div", {class: "pen"}); host.append(this.box); this.board = new Board(this.box, {head: "thor"}); this.typing = new Typing(this.board, steer, {feels: () => Shell.feel?.("tap"), own: away}) }
  ends() { this.typing.lets(); this.board.ends(); this.box.remove() }
}
export class Pen {
  // field: where it goes. room(yes): the board lies on this very page. enter(), esc(): these two keys
  constructor(field, {host, room = () => {}, enter = () => {}, esc = () => {}}) { Object.assign(this, {field, host, room, enter, esc}); this.on = this.shift = false; this.held = new Set(); field.setAttribute("inputmode", "none"); field.addEventListener("pointerdown", () => this.opens()) }
  opens() { this.field.focus(); if (this.on) return; this.on = true; this.lies() }
  // Where the board lies: on the other page if there is one. Asked again whenever the screens have changed
  lies() { if (!this.on) return; if (Shell.tell({pen: true})) { this.desk?.ends(); this.desk = null } else this.desk ||= new Desk(this.host, this, () => this.puts()); this.room(!!this.desk) }
  // Away with it, the field stays. Gives whether it was there
  puts() { if (!this.on) return false; this.on = this.shift = false; clearTimeout(this.again); this.held.clear(); if (this.desk) { const d = this.desk; this.desk = null; d.ends() } else Shell.tell({pen: false}); this.room(false); return true }
  // From the other page: [number, down], words, or null when it was put away there
  told(w) { if (!this.on || this.desk) return; if (w === null) this.puts(); else if (typeof w === "string") this.text(w); else this.key(...w) }
  key(code, down) {
    if (code === 42) { this.shift = down; return } if (HOLDS.includes(code)) { if (down) this.held.add(code); else this.held.delete(code); return } clearTimeout(this.again); if (!down) return
    const does = this.held.size ? null : code === BACK ? () => this.writes("delete") : code === ENTER ? () => this.enters() : code === ESC ? this.esc : PLAIN[code] ? () => this.text(PLAIN[code][this.shift ? 1 : 0]) : null; if (!does) return; does(); if (code !== ENTER && code !== ESC) { const goes = () => { does(); this.again = setTimeout(goes, NEXT) }; this.again = setTimeout(goes, FIRST) }
  }
  enters() { if (this.field.tagName === "TEXTAREA") this.writes("insertLineBreak"); else this.enter() }
  text(words) { this.writes("insertText", words) }
  // As if it were typed: the cursor, what is marked and how long it may be all count, and the field keeps the cursor in sight
  writes(how, words) { if (document.activeElement !== this.field) this.field.focus(); document.execCommand(how, false, words) }
}
