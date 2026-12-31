// Original Mazat texture fields. All geometry coordinates are in the
// rest mesh. Art is computed in UV space with one sRGB conversion on write.
export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const bell = (x, width = 1) => Math.exp((-x * x) / (width * width));
export const rgb = (hex) => {
  if (!/^#[\da-f]{6}$/i.test(hex)) throw Error("Use a six digit hex color");
  return hex
    .slice(1)
    .match(/../g)
    .map((k) => parseInt(k, 16));
};
export function mix(a, b, v) {
  v = clamp(v);
  return [lerp(a[0], b[0], v), lerp(a[1], b[1], v), lerp(a[2], b[2], v)];
}
export function tint(a, b, v) {
  v = clamp(v);
  for (let i = 0; i < 3; i++) a[i] += v * (b[i] - a[i]);
  return a;
}
export function image(width, height) {
  return { width, height, channels: 4, depth: 8, data: new Uint8Array(4 * width * height) };
}
export function put(pic, x, y, col, alpha = 1) {
  const i = 4 * (x + pic.width * y),
    a = pic.data;
  a[i] = clamp(Math.round(col[0]), 0, 255);
  a[i + 1] = clamp(Math.round(col[1]), 0, 255);
  a[i + 2] = clamp(Math.round(col[2]), 0, 255);
  a[i + 3] = Math.round(255 * clamp(alpha));
}
export function pixel(pic, x, y) {
  const i = (x + y * pic.width) * 4;
  return [pic.data[i], pic.data[i + 1], pic.data[i + 2]];
}
export function clone(src) {
  return { width: src.width, height: src.height, data: src.data.slice(), channels: 4, depth: 8 };
}
export function recolor(src, col) {
  const im = clone(src);
  for (let k = 0; k < im.data.length; k += 4) for (let j = 0; j < 3; j++) im.data[k + j] = col[j];
  return im;
}

