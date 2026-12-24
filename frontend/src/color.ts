/** Colour and brightness maths, a port of `engine/color.py`. */
import type { RGB } from "./types";

type Vec3 = [number, number, number];

/** Colour of a light that is on without any colour, such as a brightness-only bulb. */
const WARM_WHITE_KELVIN = 2700;
const MIN_KELVIN = 1000;
const MAX_KELVIN = 15000;
const DELTA = 6 / 29;
const KAPPA = 24389 / 27;

const RGB_TO_XYZ: Vec3[] = [
  [0.4124564, 0.3575761, 0.1804375],
  [0.2126729, 0.7151522, 0.072175],
  [0.0193339, 0.119192, 0.9503041],
];
const XYZ_TO_RGB: Vec3[] = [
  [3.2404542, -1.5371385, -0.4985314],
  [-0.969266, 1.8760108, 0.041556],
  [0.0556434, -0.2040259, 1.0572252],
];

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);
const mul = (m: Vec3[], v: Vec3) => m.map((r) => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]) as Vec3;

/** Brightness % (linear light) to perceived lightness 0-100 (CIE L*). */
export function brightnessToPerceptual(pct: number): number {
  const y = clamp(pct, 0, 100) / 100;
  return y > DELTA ** 3 ? 116 * Math.cbrt(y) - 16 : y * KAPPA;
}
export function perceptualToBrightness(lightness: number): number {
  const l = clamp(lightness, 0, 100);
  return l > 8 ? 100 * ((l + 16) / 116) ** 3 : (100 * l) / KAPPA;
}

const toSrgb = (v: number) => {
  const c = clamp(v, 0, 1);
  return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
};
const toLinear = (rgb: RGB) =>
  rgb.map((v) => {
    const c = clamp(v, 0, 255) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as Vec3;
const toSrgb8 = (v: Vec3) => v.map((c) => Math.round(toSrgb(c) * 255)) as RGB;

/** CIE 1960 (u, v) of a black body (Krystek 1985). */
function planckianUv(t: number): [number, number] {
  return [
    (0.860117757 + 1.54118254e-4 * t + 1.28641212e-7 * t * t) / (1 + 8.42420235e-4 * t + 7.08145163e-7 * t * t),
    (0.317398726 + 4.22806245e-5 * t + 4.20481691e-8 * t * t) / (1 - 2.89741816e-5 * t + 1.61456053e-7 * t * t),
  ];
}

export function kelvinToRgb(kelvin: number): RGB {
  const [u, v] = planckianUv(clamp(kelvin, MIN_KELVIN, MAX_KELVIN));
  const d = 2 * u - 8 * v + 4;
  const x = (3 * u) / d;
  const y = (2 * v) / d;
  const linear = mul(XYZ_TO_RGB, [x / y, 1, (1 - x - y) / y]).map((c) => Math.max(c, 0));
  const peak = Math.max(...linear);
  return toSrgb8(linear.map((c) => c / peak) as Vec3);
}

const kelvinCache = new Map<string, number>();

/** The nearest colour temperature, for lights without colour. */
export function rgbToKelvin(rgb: RGB): number {
  const key = rgb.join();
  let k = kelvinCache.get(key);
  if (k === undefined) kelvinCache.set(key, (k = nearestKelvin(rgb)));
  return k;
}
function nearestKelvin(rgb: RGB): number {
  const [x, y, z] = mul(RGB_TO_XYZ, toLinear(rgb));
  const sum = x + 15 * y + 3 * z;
  if (sum <= 1e-9) return WARM_WHITE_KELVIN;
  const u = (4 * x) / sum;
  const v = (6 * y) / sum;
  const distance = (mired: number) => {
    const [pu, pv] = planckianUv(1e6 / mired);
    return (pu - u) ** 2 + (pv - v) ** 2;
  };
  const low = 1e6 / MAX_KELVIN;
  const high = 1e6 / MIN_KELVIN;
  let best = high;
  for (let m = low; m < high; m += 5) if (distance(m) < distance(best)) best = m;
  let a = Math.max(low, best - 5);
  let b = Math.min(high, best + 5);
  const ratio = (Math.sqrt(5) - 1) / 2;
  for (let i = 0; i < 40; i++) {
    const c = b - ratio * (b - a);
    const d = a + ratio * (b - a);
    if (distance(c) < distance(d)) b = d;
    else a = c;
  }
  return 1e6 / ((a + b) / 2);
}

function rgbToOklab(rgb: RGB): Vec3 {
  const [r, g, b] = toLinear(rgb);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}
function oklabToRgb([L, a, b]: Vec3): RGB {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return toSrgb8([
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ]);
}

/** Blend in OKLab; the brightest channel moves in a straight line, because brightness is separate. */
export function blendRgb(a: RGB, b: RGB, t: number): RGB {
  const [la, lb] = [rgbToOklab(a), rgbToOklab(b)];
  const mixed = oklabToRgb(la.map((v, i) => lerp(v, lb[i], t)) as Vec3);
  const peak = Math.max(...mixed);
  if (peak <= 0) return mixed;
  const target = lerp(Math.max(...a), Math.max(...b), t);
  return mixed.map((c) => Math.min(255, Math.round((c * target) / peak))) as RGB;
}

/** Whether light text reads better than dark text on this colour. */
export function isDark(rgb: RGB): boolean {
  const y = mul(RGB_TO_XYZ, toLinear(rgb))[1];
  return 1.05 / (y + 0.05) > (y + 0.05) / 0.0571;
}

/** Colour on screen: scaled by brightness in linear light. */
export function displayRgb(on: boolean, brightness: number, kelvin: number | null, rgb: RGB | null): RGB {
  if (!on || brightness <= 0) return [0, 0, 0];
  const factor = clamp(brightness, 0, 100) / 100;
  return toSrgb8(toLinear(rgb ?? kelvinToRgb(kelvin || WARM_WHITE_KELVIN)).map((c) => c * factor) as Vec3);
}
