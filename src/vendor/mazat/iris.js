// Interior eye art. Each is an original motif with its own pupil,
// light return, limbal ring and a separate rigged corneal reflex.
// Nothing here alters the lid, liner, sclera boundary or lash meshes.
import { rgb, mix, tint, image, put, bell, smooth } from "./paint.js";
const { min, max, abs, hypot, pow, atan2, cos, PI } = Math;
export const irises = [
  ["lagoon", "Lagoon", "52bfc6", "f6ce76", "5df6da", 1, 0.97],
  ["kiln", "Ember", "e05038", "ffba69", "fff0af", 0.97, 0.96],
  ["haze", "Dusk", "a55591", "ff9782", "ffdd8a", 0.96, 1],
  ["jade", "Jade", "55b387", "ddf883", "ffe185", 0.99, 0.98],
  ["wild", "Catseye", "8cd143", "ffcb57", "fcffee", 0.963, 0.968],
  ["flame", "Flare", "de2749", "ff9243", "69ffd9", 1, 0.995],
  ["drop", "Icefall", "558fd7", "74f2f4", "cfebff", 0.93, 0.97],
  ["lens", "Signal", "fc8638", "ffe476", "c4fdd0", 0.953, 0.94],
  ["flower", "Bloom", "975cba", "f67b99", "ffdeb1", 0.995, 0.995],
  ["binary", "Eclipse", "4158aa", "66dedb", "ffbeca", 0.943, 0.97],
  ["star", "Northstar", "7545c6", "fa98d0", "ffd970", 1, 0.975],
  ["opal", "Opal", "d490a3", "fff0c1", "75e6ed", 0.985, 0.994],
].map(([id, name, base, light, spark, rx, ry]) => ({
  id,
  name,
  base: "#" + base,
  light: "#" + light,
  spark: "#" + spark,
  rx,
  ry,
}));
function palette(d, dye) {
  const v = rgb(dye || d.base),
    h = rgb(d.light),
    s = rgb(d.spark);
  const root = mix([20, 15, 30], v, 0.068);
  const deep = mix([22, 15, 34], v, 0.24);
  const cap = mix([22, 16, 38], v, 0.383);
  const mid = mix(v, [95, 64, 108], 0.09);
  const hot = dye ? mix(h, mix(v, [255, 244, 219], 0.55), 0.47) : h;
  const flash = mix(hot, [255, 253, 244], 0.55);
  const white = [255, 254, 251];
  return { root, deep, cap, mid, hot, flash, white, s };
}
const edge = (d, soft = 0.01) => smooth(soft, -soft, d);
const dash = (x, p, w) => edge(abs(x - p) - w);
function ellipse(x, y, rx, ry = rx) {
  return (hypot(x / rx, y / ry) - 1) * min(rx, ry);
}
function diamond(x, y, rx, ry) {
  return (abs(x) / rx + abs(y) / ry - 1) * min(rx, ry);
}
function glint(x, y, rx, ry) {
  return (pow(abs(x) / rx, 0.59) + pow(abs(y) / ry, 0.59) - 1) * min(rx, ry);
}
function teeth(theta, n) {
  return abs((((theta / (2 * PI) + 1) * n) % 1) - 0.5) * 2;
}
function glow(x, y) {
  return bell(x, 0.72) * bell(y - 0.59, 0.43);
}
// Art coordinates are normalized to an ellipse inside the triangulated disc.
// One shallow arched division replaces a noisy full-height rainbow gradient.
function draw(d, P, x, y, side) {
  const { root, deep, cap, mid, hot, flash, s, white } = P,
    id = d.id;
  const u = x * side,
    r = hypot(x, y),
    a = atan2(x, y);
  const lower = glow(x, y);
  const band = {
    lagoon: -0.135,
    kiln: -0.045,
    haze: -0.125,
    jade: -0.12,
    wild: -0.205,
    flame: 0.015,
    drop: -0.04,
    lens: -0.14,
    flower: -0.1,
    binary: 0,
    star: -0.19,
    opal: -0.12,
  }[id];
  const cut = band + 0.145 * x * x + (id === "drop" ? 0.11 * u : id === "jade" ? -0.055 * u : 0);
  const below = edge(cut - y);
  const a0 = mix(deep, cap, 0.1 + 0.83 * smooth(-0.91, -0.12, y));
  let c = mix(a0, mix(mid, hot, 0.14 + 0.44 * lower), below);
  const rim = mix(root, deep, smooth(-0.4, 0.94, y) * 0.67);
  let inset = 0.888;
  if (!["flower", "binary", "star", "opal"].includes(id)) {
    const k = id === "wild" ? 14 : id === "jade" ? 18 : 11.6;
    const stripe = pow(max(0, cos((u + 0.46 * y) * PI * k)), 3.7);
    tint(c, root, 0.51 * stripe * (1 - below) * smooth(-1, -0.52, y));
    tint(c, deep, dash(y, cut, 0.032) * 0.86);
  }
  if (id === "lagoon") {
    const disk = hypot(x + 0.035, y - 0.92);
    tint(c, deep, 0.52 * edge(ellipse(x, y + 0.115, 0.274, 0.385)));
    tint(c, hot, edge(disk - 0.491) * 0.51);
    tint(c, flash, edge(disk - 0.423) * 0.7);
    tint(c, s, edge(hypot(u - 0.17, y - 0.23) - 0.075));
    tint(c, [255, 123, 149], edge(hypot(u - 0.22, y + 0.145) - 0.043));
    tint(c, white, edge(hypot(u + 0.472, y - 0.366) - 0.041));
    inset = 0.924;
  } else if (id === "kiln") {
    const v = ellipse(x, y + 0.017, 0.241, 0.421);
    tint(c, mid, 0.83 * below);
    tint(c, hot, 0.48 * edge(hypot(x, y - 0.5) - 0.656) * below);
    tint(c, deep, edge(v - 0.034) * 0.65);
    tint(c, root, edge(v) * 0.87);
    const teethArc = abs(atan2(x, y + 0.02));
    const ti = teeth(a + 0.055, 26);
    const tick = dash(hypot(x, y + 0.043), 0.562, 0.065 - 0.034 * ti);
    const glimmer = mix(hot, deep, smooth(0.39, 1.64, teethArc));
    tint(c, glimmer, tick * edge(ti - 0.72) * edge(teethArc - 1.39));
    tint(c, flash, 0.72 * edge(hypot(x, y - 1.02) - 0.419));
    tint(c, s, 0.88 * edge(ellipse(u - 0.29, y - 0.38, 0.045, 0.062)));
    inset = 0.847;
  } else if (id === "haze") {
    tint(c, [45, 44, 85], 0.61 * (1 - below));
    tint(c, mix(mid, root, 0.22), 0.97 * dash(y, cut + 0.027, 0.043));
    const v = ellipse(x, y + 0.086, 0.188, 0.327);
    tint(c, deep, 0.96 * edge(v));
    tint(c, hot, 0.54 * edge(v + 0.078) * smooth(-0.23, 0.27, y));
    const base = hypot(x - 0.05 * side, y - 0.874);
    tint(c, mix(mid, [255, 104, 200], 0.62), edge(base - 0.508));
    tint(c, hot, edge(base - 0.44));
    tint(c, s, edge(ellipse(u + 0.227, y - 0.444, 0.049, 0.088)));
    tint(c, [121, 255, 229], edge(hypot(u + 0.303, y - 0.54) - 0.032));
    inset = 0.87;
  } else if (id === "jade") {
    tint(c, deep, 0.65 * edge(ellipse(x, y + 0.05, 0.37, 0.48)));
    tint(c, root, edge(ellipse(x, y + 0.045, 0.232, 0.298)));
    const dr = hypot(x, y + 0.042);
    tint(c, hot, edge(0.475 - dr) * edge(dr - 0.73) * smooth(-0.18, 0.43, y) * 0.62);
    const valley = y - 0.49 + 0.39 * x * x;
    tint(c, s, edge(-valley) * edge(dr - 0.69) * 0.93);
    tint(c, flash, edge(diamond(u - 0.382, y - 0.33, 0.086, 0.09)));
    tint(c, white, edge(ellipse(u + 0.345, y - 0.146, 0.033)));
    inset = 0.879;
  } else if (id === "wild") {
    const slit = abs(x) - 0.193 * pow(max(0, 1 - abs(y + 0.02) / 0.66), 0.69) + max(0, abs(y + 0.02) - 0.66);
    tint(c, mid, below * (0.36 + 0.31 * bell(y, 0.46)));
    tint(c, hot, edge(0.29 - y - 0.41 * x * x) * below * 0.59);
    tint(c, flash, dash(y, 0.56 - 0.42 * x * x, 0.026) * 0.7 * edge(abs(x) - 0.5));
    tint(c, hot, edge(slit - 0.052) * 0.55);
    tint(c, root, edge(slit));
    tint(c, s, edge(hypot(u - 0.34, y - 0.22) - 0.066));
    inset = 0.868;
  } else if (id === "flame") {
    tint(c, mid, 0.4 * bell(y + 0.23, 0.44));
    const bath = ellipse(x, y - 0.516, 0.714, 0.476);
    tint(c, mid, edge(bath));
    tint(c, mix(hot, mid, 0.35), edge(bath + 0.08));
    const tip = abs(x) + max(0, 0.41 - y) * 0.63;
    tint(c, hot, 0.87 * edge(tip - 0.392) * edge(bath + 0.112));
    const pupil = ellipse(x, y + 0.044, 0.267, 0.413);
    tint(c, deep, edge(pupil - 0.044));
    tint(c, mix(mid, [255, 67, 13], 0.49), edge(pupil));
    tint(c, s, edge(hypot(u - 0.423, y - 0.345) - 0.079));
    tint(c, white, 0.74 * edge(hypot(u - 0.51, y - 0.19) - 0.031));
    inset = 0.876;
  } else if (id === "drop") {
    const y0 = y + 0.086;
    const v = diamond(x, y0, 0.271, 0.481);
    tint(c, hot, 0.32 * edge(v - 0.138));
    tint(c, deep, edge(v - 0.038));
    tint(c, root, edge(v));
    tint(c, hot, edge(diamond(x, y0, 0.096, 0.181)));
    const edge0 = 0.53 - 0.55 * abs(x);
    tint(c, hot, 0.78 * edge(edge0 - y) * edge(r - 0.741));
    tint(c, white, 0.71 * edge(diamond(u + 0.328, y - 0.31, 0.081, 0.13)));
    tint(c, s, edge(diamond(u - 0.5, y - 0.144, 0.044, 0.062)));
    inset = 0.89;
  } else if (id === "lens") {
    tint(c, mid, 0.86 * below);
    const d1 = hypot(x, y + 0.012);
    tint(c, deep, edge(d1 - 0.456));
    tint(c, s, dash(d1, 0.382, 0.025));
    tint(c, mid, edge(d1 - 0.28));
    tint(c, root, edge(d1 - 0.213));
    const bar = teeth(a, 16);
    tint(c, flash, dash(d1, 0.559, 0.064) * edge(bar - 0.603) * edge(abs(a) - 1.22));
    const rim = ellipse(x, y - 0.858, 0.349, 0.184);
    tint(c, hot, edge(rim));
    inset = 0.842;
  } else if (id === "flower") {
    const wave = cos(a * 8 + 0.24);
    const flower = pow(0.5 + 0.5 * wave, 0.25);
    const end = 0.592 + 0.188 * flower;
    c = mix(cap, mid, 0.73 * smooth(-0.91, 0.1, y));
    tint(c, mid, 0.69 * edge(r - end));
    tint(c, hot, (0.37 + 0.63 * smooth(-0.14, 0.54, y)) * edge(r - end + 0.062) * (0.62 + flower * 0.38));
    tint(c, deep, 0.65 * edge(r - 0.33));
    tint(c, root, edge(ellipse(x, y + 0.02, 0.228, 0.29)));
    tint(c, flash, edge(diamond(u - 0.3, y - 0.22, 0.061, 0.082)));
    tint(c, s, edge(ellipse(u + 0.123, y - 0.47, 0.089, 0.057)));
    tint(c, hot, dash(r, 0.823, 0.015) * 0.92);
    inset = 0.887;
  } else if (id === "binary") {
    c = mix(deep, mid, smooth(-0.25, 0.7, y));
    const arc = y - 0.1 + 0.49 * x * x;
    tint(c, hot, edge(-arc) * 0.74);
    tint(c, hot, dash(r, 0.628, 0.059) * 0.71);
    tint(c, root, edge(hypot(x, y + 0.127) - 0.56));
    tint(c, deep, edge(hypot(x, y + 0.213) - 0.443) * 0.9);
    tint(c, hot, edge(ellipse(u + 0.066, y + 0.096, 0.093, 0.145)));
    tint(c, white, dash(hypot(x, y + 0.127), 0.587, 0.031) * edge(-y + 0.18));
    tint(c, s, edge(hypot(u - 0.455, y - 0.38) - 0.067));
    inset = 0.886;
  } else if (id === "star") {
    c = mix(deep, mid, smooth(-0.7, 0.59, y));
    const v = glint(x, y + 0.029, 0.374, 0.516);
    const band = y + 0.09 + 0.238 * u;
    tint(c, mid, 0.54 * dash(band, 0.014, 0.164));
    tint(c, hot, 0.93 * edge(0.388 - y - 0.48 * x * x));
    tint(c, mid, 0.6 * dash(y, 0.42 - x * x, 0.057));
    tint(c, deep, edge(ellipse(x, y + 0.034, 0.459, 0.484)));
    tint(c, hot, edge(v - 0.063));
    tint(c, flash, edge(v));
    tint(c, s, edge(glint(u - 0.458, y - 0.32, 0.072, 0.099)));
    tint(c, white, edge(hypot(u - 0.605, y - 0.116) - 0.031));
    inset = 0.869;
  } else if (id === "opal") {
    c = mix(cap, mid, smooth(-0.686, 0.28, y));
    const e = ellipse(x, y + 0.031, 0.316, 0.384);
    const dome = y + 0.194 - 0.173 * x * x;
    tint(c, hot, 0.82 * edge(-dome));
    tint(c, mid, edge(e - 0.025));
    tint(c, deep, edge(e) * 0.64);
    const tintArc = ellipse(x, y - 0.882, 0.64, 0.532);
    tint(c, white, 0.74 * edge(tintArc));
    tint(c, s, edge(ellipse(u - 0.565, y + 0.007, 0.064, 0.083)));
    tint(c, hot, 0.8 * edge(hypot(u + 0.13, y - 0.186) - 0.058));
    tint(c, flash, dash(r, 0.788, 0.026) * 0.7);
    inset = 0.89;
  }
  tint(c, deep, 0.33 * smooth(0.65, inset + 0.019, r));
  tint(c, rim, smooth(inset - 0.008, inset + 0.016, r));
  return c;
}
// The two native highlight islands differ in size and height, especially
// between the two rigs. Keep white reflections on their existing layer
// to respect the lid closure, highlight-hide blend and the gaze bones.
function reflection(d, P, x, y, male, side) {
  // Corneal islands are not mirrored. Register both flashes rather than
  // assuming that the native specular UVs are centered on the irises.
  const left = side < 0;
  const a = x + (male ? (left ? 0.881 : 0.971) : left ? 0.694 : 0.764);
  const b = y + (male ? (left ? -0.014 : 0.058) : left ? 0.448 : 0.44);
  const u = a * 0.898 + b * 0.44,
    v = -a * 0.44 + b * 0.898;
  let q;
  switch (d.id) {
    case "star":
    case "drop":
      q = glint(a, b, 0.155, male ? 0.136 : 0.155);
      break;
    case "wild":
    case "lens":
      q = diamond(a, b, 0.13, 0.107);
      break;
    case "opal":
      q = min(ellipse(u, v, 0.152, 0.085), ellipse(u + 0.099, v + 0.089, 0.041));
      break;
    case "haze":
    case "flame":
      q = ellipse(u, v, 0.146, 0.073);
      break;
    case "binary":
    case "flower":
      q = hypot(a, b) - 0.094;
      break;
    default:
      q = ellipse(u, v, 0.125, 0.093);
  }
  const pix = edge(q, 0.011);
  const dot = male ? 0 : edge(hypot(x - (left ? 0.788 : 0.706), y - 0.5) - 0.048);
  return { col: dot > 0.5 ? P.flash : P.white, a: max(pix, dot) };
}
export function paintEye(d, male = false, dye) {
  const P = palette(d, dye);
  const iris = image(1024, 512),
    light = image(1024, 512);
  for (const side of [-1, 1]) {
    const center = side > 0 ? 768 : 256;
    for (let j = 118; j < 403; j++)
      for (let i = center - 124; i < center + 125; i++) {
        const X = (i + 0.5 - center) / 110,
          Y = (j + 0.5 - 259) / 123;
        const x = X / d.rx,
          y = Y / d.ry,
          r = hypot(x, y);
        put(iris, i, j, r < 1.03 ? draw(d, P, x, y, side) : P.root, edge(r - 1, 0.009));
        const shine = reflection(d, P, X, Y, male, side);
        put(light, i, j, shine.col, shine.a);
      }
  }
  return { iris, light };
}
export function applyIris(rig, d, opt) {
  const { iris, light } = paintEye(d, rig.sex === "M", opt.irisColor);
  rig.assign("iris", iris);
  rig.assign("highlight", light);
}

