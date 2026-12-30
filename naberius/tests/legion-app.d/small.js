// What a small loudspeaker leaves of a sound, and how loud that is for the ear: LUFS (ITU-R BS.1770: weighted like the ear, the loudest 0.4 s) of everything above 300 Hz.
// Handhelds give next to nothing below that: a cave that measured well as a whole couldn't be heard on the Thor at all.
"use strict";
const FROM = 300;
const run = (x, [b0, b1, b2, a1, a2]) => { const y = new Float64Array(x.length); let p = 0, q = 0, r = 0, s = 0; for (let i = 0; i < x.length; i++) { const v = x[i], o = b0 * v + b1 * p + b2 * q - a1 * r - a2 * s; q = p; p = v; s = r; y[i] = r = o; } return y; };
const high = (rate, f, q) => { const w = 2 * Math.PI * f / rate, c = Math.cos(w), l = Math.sin(w) / 2 / q, a = 1 + l; return [(1 + c) / 2 / a, -(1 + c) / a, (1 + c) / 2 / a, -2 * c / a, (1 - l) / a]; };
const ear = rate => {
    const g = 10 ** (3.999843853973347 / 20), k = Math.tan(Math.PI * 1681.974450955533 / rate), q = .7071752369554196, w = g ** .4996667741545416, a = 1 + k / q + k * k;
    const n = Math.tan(Math.PI * 38.13547087602444 / rate), p = .5003270373238773, b = 1 + n / p + n * n;
    return [[(g + w * k / q + k * k) / a, 2 * (k * k - g) / a, (g - w * k / q + k * k) / a, 2 * (k * k - 1) / a, (1 - k / q + k * k) / a], [1, -2, 1, 2 * (n * n - 1) / b, (1 - n / p + n * n) / b]];
};
// sides: one or two lists of samples from -1 to 1. {all, most, calm}: LUFS over all of it, of its loudest 0.4 s, and of one that three quarters of it are louder than: that's the room between what he does
exports.left = (sides, rate, from = FROM) => {
    const heard = sides.map(x => [...(from ? [high(rate, from, .5412), high(rate, from, 1.3066)] : []), ...ear(rate)].reduce(run, x)), n = heard[0].length, sum = new Float64Array(n + 1), win = Math.min(n, Math.round(.4 * rate));
    for (let i = 0; i < n; i++) { let s = 0; for (const x of heard) s += x[i] * x[i]; sum[i + 1] = sum[i] + s; }
    const db = p => -.691 + 10 * Math.log10(p + 1e-14); const of = [];
    for (let i = 0; i + win <= n; i += Math.round(rate / 50)) of.push(sum[i + win] - sum[i]);
    of.sort((a, b) => a - b);
    return {all: db(sum[n] / n), most: db(of[of.length - 1] / Math.round(.4 * rate)), calm: db(of[of.length >> 2] / win)};
};
// 16 bit samples of a file, `wide` channels in turn
exports.sides = (b, wide) => Array.from({length: wide}, (_, s) => Float64Array.from({length: Math.floor(b.length / 2 / wide)}, (_, i) => b.readInt16LE(2 * (i * wide + s)) / 32768));
// How it has to be at 7 of 10, [least, most]. What he does is well above the cave, his steps only a little, and what the room does by itself lies beside it
exports.CAVE = [-27, -22];
exports.OWN = {ring: [-25, -18], split: [-25, -18], step: [-24, -18], tap: [-25, -18], door: [-26, -19], latch: [-30, -21], bone: [-31, -22], breath: [-30, -21], drop: [-27, -19], boom: [-14, -11], click: [-25, -18], beat: [-28, -19],
    // heard only while the cave is held at half: the breaks lie under his howl and between the plates, his knuckles crack in the quiet after it
    clamps: [-26, -19], stands: [-26, -19], breaks1: [-28, -19], breaks2: [-28, -19], breaks3: [-28, -19], breaks4: [-28, -19], breaks5: [-28, -19], knuckle1: [-27, -20], knuckle2: [-27, -20], knuckle3: [-27, -20], knuckle4: [-27, -20],
    // what mends his sleeve while he reads on is well below the sting, it lies beside the cave
    bleeds: [-27, -19], mends: [-26, -19], heaves: [-28, -20], stitch: [-28, -20], tight: [-26, -19]};
exports.DEED = [-20.5, -13.5];
