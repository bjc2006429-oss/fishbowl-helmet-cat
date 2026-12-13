// One Image: The Cat Is Innocent
// A deterministic Node 22 program (standard library only, no network)
// that paints one PNG: a cat sitting perfectly upright and serene,
// wearing the goldfish bowl over its head like an astronaut helmet.
// The goldfish is still in there, swimming at eye level. The cat has
// clearly never seen a fish in its life.

import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const W = 1024;
const H = 1024;
const px = new Uint8Array(W * H * 4);

type RGB = [number, number, number];

function blend(x: number, y: number, c: RGB, a: number): void {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 4;
  px[i] = Math.round(px[i] * (1 - a) + c[0] * a);
  px[i + 1] = Math.round(px[i + 1] * (1 - a) + c[1] * a);
  px[i + 2] = Math.round(px[i + 2] * (1 - a) + c[2] * a);
  px[i + 3] = 255;
}

function rect(x0: number, y0: number, x1: number, y1: number, c: RGB, a = 1): void {
  for (let y = Math.floor(y0); y < y1; y++)
    for (let x = Math.floor(x0); x < x1; x++) blend(x, y, c, a);
}

function ellipse(cx: number, cy: number, rx: number, ry: number, c: RGB, a = 1): void {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
    for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const dx = (x - cx) / rx;
      const dy = (y - cy) / ry;
      if (dx * dx + dy * dy <= 1) blend(x, y, c, a);
    }
}

function circle(cx: number, cy: number, r: number, c: RGB, a = 1): void {
  ellipse(cx, cy, r, r, c, a);
}

function ring(cx: number, cy: number, r: number, w: number, c: RGB, a = 1): void {
  for (let y = Math.floor(cy - r - w); y <= cy + r + w; y++)
    for (let x = Math.floor(cx - r - w); x <= cx + r + w; x++) {
      const d = Math.hypot(x - cx, y - cy);
      if (Math.abs(d - r) <= w / 2) blend(x, y, c, a);
    }
}

function line(x0: number, y0: number, x1: number, y1: number, w: number, c: RGB, a = 1): void {
  const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    circle(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, w / 2, c, a);
  }
}

// An arc of a circle, angles in radians, drawn as a thick stroke.
function arc(
  cx: number, cy: number, r: number, a0: number, a1: number,
  w: number, c: RGB, a = 1,
): void {
  const steps = Math.max(4, Math.ceil(Math.abs(a1 - a0) * r * 2));
  for (let s = 0; s <= steps; s++) {
    const t = a0 + ((a1 - a0) * s) / steps;
    circle(cx + r * Math.cos(t), cy + r * Math.sin(t), w / 2, c, a);
  }
}

function poly(points: Array<[number, number]>, c: RGB, a = 1): void {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const x0 = Math.floor(Math.min(...xs));
  const x1 = Math.ceil(Math.max(...xs));
  const y0 = Math.floor(Math.min(...ys));
  const y1 = Math.ceil(Math.max(...ys));
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      let inside = false;
      for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
        const [xi, yi] = points[i];
        const [xj, yj] = points[j];
        if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi)
          inside = !inside;
      }
      if (inside) blend(x, y, c, a);
    }
}

function roundRect(
  x0: number, y0: number, x1: number, y1: number, r: number, c: RGB, a = 1,
): void {
  rect(x0 + r, y0, x1 - r, y1, c, a);
  rect(x0, y0 + r, x1, y1 - r, c, a);
  circle(x0 + r, y0 + r, r, c, a);
  circle(x1 - r, y0 + r, r, c, a);
  circle(x0 + r, y1 - r, r, c, a);
  circle(x1 - r, y1 - r, r, c, a);
}

// An arc of an ellipse, angles in radians, drawn as a thick stroke.
function ellipseArc(
  cx: number, cy: number, rx: number, ry: number, a0: number, a1: number,
  w: number, c: RGB, a = 1,
): void {
  const steps = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 2));
  for (let s = 0; s <= steps; s++) {
    const t = a0 + ((a1 - a0) * s) / steps;
    circle(cx + rx * Math.cos(t), cy + ry * Math.sin(t), w / 2, c, a);
  }
}

const INK: RGB = [43, 36, 48];
const ORANGE: RGB = [244, 154, 62];
const ORANGE_DARK: RGB = [214, 110, 38];
const CREAM: RGB = [255, 240, 214];
const GLASS: RGB = [168, 216, 240];

// ---- the room: warm wall, teal floor, one round rug ----
for (let y = 0; y < 770; y++) {
  const t = y / 770;
  rect(0, y, W, y + 1, [
    Math.round(250 - 14 * t),
    Math.round(233 - 22 * t),
    Math.round(199 - 30 * t),
  ]);
}
rect(0, 770, W, H, [38, 110, 116]);
rect(0, 770, W, 786, [28, 88, 94]);
ellipse(512, 928, 400, 82, [214, 84, 76]);
ellipse(512, 928, 356, 68, [226, 104, 90]);
ellipse(512, 928, 300, 54, [214, 84, 76]);

// a small puddle where the bowl dripped, off to the left
ellipse(196, 946, 92, 20, [120, 196, 226], 0.75);
ellipse(172, 940, 40, 10, [190, 230, 248], 0.8);
circle(120, 918, 7, [120, 196, 226], 0.8);
circle(268, 922, 6, [120, 196, 226], 0.8);

// ---- the cat, sitting bolt upright like a statue of innocence ----
// haunches and body
ellipse(512, 790, 238, 196, ORANGE);
ellipse(512, 792, 148, 152, CREAM);
// tabby stripes on the flanks
arc(306, 748, 54, -0.7, 0.7, 14, ORANGE_DARK);
arc(718, 748, 54, Math.PI - 0.7, Math.PI + 0.7, 14, ORANGE_DARK);
// tail curled around the right side, tip resting in front of the paws
ellipseArc(512, 798, 258, 160, -0.3, 1.95, 50, ORANGE);
ellipseArc(512, 798, 258, 160, 0.32, 0.5, 52, ORANGE_DARK);
ellipseArc(512, 798, 258, 160, 0.95, 1.1, 52, ORANGE_DARK);
ellipseArc(512, 798, 258, 160, 1.66, 1.95, 50, CREAM);

// front legs, placed together with great dignity
roundRect(448, 700, 502, 918, 26, ORANGE);
roundRect(522, 700, 576, 918, 26, ORANGE);
ellipse(475, 936, 48, 26, CREAM);
ellipse(549, 936, 48, 26, CREAM);
ellipseArc(475, 936, 48, 26, 0.15, Math.PI - 0.15, 6, ORANGE_DARK);
ellipseArc(549, 936, 48, 26, 0.15, Math.PI - 0.15, 6, ORANGE_DARK);
line(475, 924, 475, 948, 5, ORANGE_DARK);
line(549, 924, 549, 948, 5, ORANGE_DARK);

// ---- head (inside the bowl, but drawn before the glass) ----
// ears, slightly flattened by the bowl
poly([[386, 372], [404, 238], [496, 318]], ORANGE);
poly([[638, 372], [620, 238], [528, 318]], ORANGE);
poly([[408, 344], [418, 272], [468, 318]], [248, 168, 168]);
poly([[616, 344], [606, 272], [556, 318]], [248, 168, 168]);
circle(512, 448, 178, ORANGE);
ellipse(512, 512, 108, 82, CREAM);
// forehead stripes
line(512, 282, 512, 330, 15, ORANGE_DARK);
line(458, 292, 470, 338, 14, ORANGE_DARK);
line(566, 292, 554, 338, 14, ORANGE_DARK);
// cheek stripes, low on the cheeks where they belong
line(356, 528, 402, 538, 12, ORANGE_DARK);
line(668, 528, 622, 538, 12, ORANGE_DARK);

// the face: eyes closed, utterly at peace, has never met a fish
arc(440, 442, 34, Math.PI * 0.08, Math.PI * 0.92, 11, INK);
arc(584, 442, 34, Math.PI * 0.08, Math.PI * 0.92, 11, INK);
poly([[496, 498], [528, 498], [512, 518]], [232, 104, 128]);
arc(488, 516, 24, Math.PI * 0.05, Math.PI * 0.85, 8, INK);
arc(536, 516, 24, Math.PI * 0.15, Math.PI * 0.95, 8, INK);
ellipse(408, 512, 30, 17, [248, 150, 140], 0.55);
ellipse(616, 512, 30, 17, [248, 150, 140], 0.55);
// whiskers
for (const s of [-1, 1]) {
  line(512 + s * 66, 500, 512 + s * 168, 478, 6, [255, 255, 255], 0.9);
  line(512 + s * 68, 522, 512 + s * 172, 524, 6, [255, 255, 255], 0.9);
  line(512 + s * 64, 542, 512 + s * 158, 570, 6, [255, 255, 255], 0.9);
}

// ---- the water still in the bowl, up over the cat's eyes ----
// The bowl went over head-first and somehow kept its water. The cat
// is serene about this. The cat is serene about everything.
const BOWL_CX = 512;
const BOWL_CY = 428;
const BOWL_R = 262;
const WATER_Y = 336;
{
  const pts: Array<[number, number]> = [];
  const a = Math.asin((WATER_Y - BOWL_CY) / BOWL_R);
  for (let t = a; t <= Math.PI - a; t += 0.02)
    pts.push([BOWL_CX + BOWL_R * Math.cos(t), BOWL_CY + BOWL_R * Math.sin(t)]);
  poly(pts, [96, 178, 226], 0.19);
  const half = BOWL_R * Math.cos(a);
  line(BOWL_CX - half, WATER_Y, BOWL_CX + half, WATER_Y, 7, [210, 240, 252], 0.85);
}

// ---- the goldfish, still in residence, at eye level ----
{
  const fx = 650;
  const fy = 408;
  // tail fin, kept inside the glass
  poly([[fx + 44, fy], [fx + 98, fy - 44], [fx + 86, fy], [fx + 98, fy + 44]], [238, 92, 52]);
  // body
  ellipse(fx, fy, 58, 38, [250, 122, 44]);
  ellipse(fx - 12, fy + 12, 38, 20, [255, 176, 92]);
  // dorsal and side fins
  poly([[fx - 4, fy - 34], [fx + 28, fy - 56], [fx + 38, fy - 28]], [238, 92, 52]);
  poly([[fx + 2, fy + 10], [fx + 34, fy + 38], [fx + 6, fy + 40]], [238, 92, 52], 0.9);
  // gill curve and a very unimpressed eye, aimed at the cat
  arc(fx - 26, fy, 29, -1.1, 1.1, 6, [214, 84, 36]);
  circle(fx - 38, fy - 9, 10, [255, 255, 255]);
  circle(fx - 42, fy - 9, 5.5, INK);
  arc(fx - 53, fy + 14, 9, Math.PI * 0.9, Math.PI * 1.9, 5, [160, 52, 28]);
}
// bubbles rising past the cat's ear
for (const [bx, by, br] of [
  [648, 300, 13], [676, 262, 10], [640, 224, 8],
  [356, 330, 10], [330, 292, 7],
] as Array<[number, number, number]>) {
  circle(bx, by, br, [225, 246, 255], 0.5);
  ring(bx, by, br, 3, [255, 255, 255], 0.8);
}

// ---- the bowl itself: glass over everything ----
circle(BOWL_CX, BOWL_CY, BOWL_R, GLASS, 0.16);
ring(BOWL_CX, BOWL_CY, BOWL_R, 13, [126, 196, 232], 0.95);
ring(BOWL_CX, BOWL_CY, BOWL_R - 16, 4, [225, 246, 255], 0.7);
// glass highlight, upper left
arc(BOWL_CX, BOWL_CY, BOWL_R - 44, Math.PI * 1.08, Math.PI * 1.42, 20, [255, 255, 255], 0.55);
arc(BOWL_CX, BOWL_CY, BOWL_R - 44, Math.PI * 0.18, Math.PI * 0.3, 12, [255, 255, 255], 0.35);
// the bowl's rim resting on the cat's shoulders
ellipseArc(BOWL_CX, 686, 148, 30, 0.15, Math.PI - 0.15, 12, [96, 168, 214], 0.9);
// drips escaping under the rim
for (const [dx, dy] of [[372, 726], [652, 718], [512, 742]] as Array<[number, number]>) {
  ellipse(dx, dy, 9, 15, [120, 196, 226], 0.85);
  circle(dx - 3, dy - 5, 3, [225, 246, 255], 0.9);
}

// ---- PNG encoding (zlib from the standard library) ----
const crcTable = new Int32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  crcTable[n] = c;
}
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0);
ihdr.writeUInt32BE(H, 4);
ihdr[8] = 8; // bit depth
ihdr[9] = 6; // RGBA
const raw = Buffer.alloc(H * (1 + W * 4));
for (let y = 0; y < H; y++) {
  raw[y * (1 + W * 4)] = 0;
  Buffer.from(px.buffer, y * W * 4, W * 4).copy(raw, y * (1 + W * 4) + 1);
}
const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk("IHDR", ihdr),
  chunk("IDAT", deflateSync(raw, { level: 9 })),
  chunk("IEND", Buffer.alloc(0)),
]);
if (png.length > 1048576) throw new Error(`PNG is ${png.length} bytes, past the 1 MiB gate`);

const out = process.argv[2] ?? "/output/entry.png";
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, png);
console.log(`wrote ${out} (${png.length} bytes, ${W}x${H})`);
