// What more than one of the rare ones needs from the cave.
import {H} from "../scene.js"
// The stone of the cave as it lies in the stage, to be changed: {data, w, h, gl}
export function stone(st) {
  const g = st.g, rock = st.layers.rock, gl = !!g?.createTexture, h = H; if (!gl) return {w: rock.w, h, gl, data: new Uint8Array(rock.data)}
  const w = st.wide, data = new Uint8Array(w * h * 4), f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, rock, 0); g.readPixels(0, 0, w, h, g.RGBA, g.UNSIGNED_BYTE, data); g.bindFramebuffer(g.FRAMEBUFFER, null); g.deleteFramebuffer(f); return {data, w, h, gl}
}
