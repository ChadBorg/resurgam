// What a pretend page draws with: a canvas gives this for "2d", as every real one does, and nothing for the rest. Whoever builds the cave without a browser needs it, for the small signs are drawn while the page is built
export const pen = k => k === "2d" ? new Proxy({}, {get: () => () => ({data: []}), set: () => true}) : null
