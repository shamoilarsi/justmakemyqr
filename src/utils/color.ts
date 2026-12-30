export type Rgb = [number, number, number];

export const WHITE = "#ffffff";
export const BLACK = "#000000";

export function toRgb(hex: string): Rgb {
  const value = parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

export function toHex(rgb: Rgb): string {
  return `#${rgb
    .map((c) =>
      Math.round(Math.min(255, Math.max(0, c)))
        .toString(16)
        .padStart(2, "0")
    )
    .join("")}`;
}

/** Blends `a` towards `b`; t = 0 returns `a`, t = 1 returns `b`. */
export function mix(a: string, b: string, t: number): string {
  const [from, to] = [toRgb(a), toRgb(b)];
  return toHex(from.map((c, i) => c + (to[i] - c) * t) as Rgb);
}

/** WCAG relative luminance, 0 (black) to 1 (white). */
export function luminance(hex: string): number {
  const [r, g, b] = toRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Nudges a colour towards `target` until it contrasts with `against`. */
export function ensureContrast(
  color: string,
  against: string,
  target: string,
  ratio: number
): string {
  const STEPS = 12;
  for (let i = 0; i <= STEPS; i++) {
    const candidate = mix(color, target, i / STEPS);
    if (contrastRatio(candidate, against) >= ratio) return candidate;
  }
  return target;
}
