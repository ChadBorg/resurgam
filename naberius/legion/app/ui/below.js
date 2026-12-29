// The lower screen: his cave.
import {Stage} from "./stage.js"
import {build, draw, rest, W, H} from "./scene.js"
export class Cave { constructor(root) { this.c = document.createElement("canvas"); this.c.style.cssText = "position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;object-fit:contain"; root.replaceChildren(this.c); this.stage = new Stage(this.c, W, H); build(this.stage) } async start() { draw(this.stage, rest(3)) } screens() {} stop() {} }
