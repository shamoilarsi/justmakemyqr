import { Design } from "@/types/design";
import { QrMatrix } from "../matrix";
import { cellNoise } from "../random";
import { badgeHalf, circleRadius, FILLER_GAP, rise, Unit } from "./layout";
import { place, Point, roundedRect } from "./path";
import { fluidFillets, isJoined, moduleLoops, Neighbours } from "./shapes";

const BRICK_SIZES: Point[] = [[2, 2], [3, 1], [1, 3], [2, 1], [1, 2], [1, 1]];

/** Grid lookups that include the filler around a circular code. */
export function createGrid(matrix: QrMatrix, design: Design) {
  const { size } = matrix;
  const radius = circleRadius(size);
  const reach =
    design.silhouette === "circle" ? Math.ceil(radius - size / 2) : 0;
  const half = badgeHalf(size, design) + 0.3;

  const underLogo = (x: number, y: number) => {
    if (!design.logo || design.logoPlate === "none") return false;
    const [dx, dy] = [x + 0.5 - size / 2, y + 0.5 - size / 2];
    return design.logoPlate === "circle"
      ? Math.hypot(dx, dy) < half
      : Math.max(Math.abs(dx), Math.abs(dy)) < half;
  };
  const isFiller = (x: number, y: number) => {
    const near = -FILLER_GAP;
    const far = size + FILLER_GAP;
    if (x >= near && y >= near && x < far && y < far) return false;
    return Math.hypot(x + 0.5 - size / 2, y + 0.5 - size / 2) < radius - 0.4;
  };
  const isDark = (x: number, y: number) => {
    if (reach && isFiller(x, y)) return cellNoise(x, y, design.seed) < 0.5;
    return matrix.isDark(x, y) && !matrix.isEye(x, y) && !underLogo(x, y);
  };
  return { from: -reach, to: size + reach, isDark, underLogo };
}

export function neighboursOf(
  x: number,
  y: number,
  isDark: (x: number, y: number) => boolean
): Neighbours {
  return {
    n: isDark(x, y - 1),
    ne: isDark(x + 1, y - 1),
    e: isDark(x + 1, y),
    se: isDark(x + 1, y + 1),
    s: isDark(x, y + 1),
    sw: isDark(x - 1, y + 1),
    w: isDark(x - 1, y),
    nw: isDark(x - 1, y - 1),
  };
}

function brickUnits(
  from: number,
  to: number,
  isDark: (x: number, y: number) => boolean,
  size: number,
  design: Design
): Unit[] {
  const used = new Set<string>();
  const free = (x: number, y: number) => isDark(x, y) && !used.has(`${x},${y}`);
  const units: Unit[] = [];
  const gap = (1 - design.moduleSize) / 2;
  for (let y = from; y < to; y++) {
    for (let x = from; x < to; x++) {
      if (!free(x, y)) continue;
      const cellsOf = ([w, h]: Point): Point[] =>
        Array.from({ length: w * h }, (_, i) => [
          x + (i % w),
          y + Math.floor(i / w),
        ]);
      const skip = Math.floor(cellNoise(x, y, design.seed) * 3);
      const sizes = [...BRICK_SIZES.slice(skip), ...BRICK_SIZES.slice(0, skip)];
      const fit =
        sizes.find(
          (s) => s[0] * s[1] > 1 && cellsOf(s).every(([cx, cy]) => free(cx, cy))
        ) ?? [1, 1];
      const cells = cellsOf(fit);
      cells.forEach(([cx, cy]) => used.add(`${cx},${cy}`));
      const [w, h] = fit;
      units.push({
        role: "module",
        x: x + w / 2,
        y: y + h / 2,
        loops: [
          roundedRect(x + gap, y + gap, x + w - gap, y + h - gap, 0.1),
        ],
        rise: rise(x + w / 2, y + h / 2, size, design),
        cells: cells.map(([cx, cy]) => [cx + 0.5, cy + 0.5]),
      });
    }
  }
  return units;
}

export function moduleUnits(
  grid: ReturnType<typeof createGrid>,
  size: number,
  design: Design
): Unit[] {
  const { from, to, isDark } = grid;
  if (design.moduleShape === "bricks") {
    return brickUnits(from, to, isDark, size, design);
  }
  const joined = isJoined(design.moduleShape);
  const units: Unit[] = [];
  for (let y = from; y < to; y++) {
    for (let x = from; x < to; x++) {
      const near = neighboursOf(x, y, isDark);
      const dark = isDark(x, y);
      const loops = dark
        ? moduleLoops(design.moduleShape, near)
        : design.moduleShape === "fluid"
          ? fluidFillets(near)
          : [];
      if (!loops.length) continue;
      const [cx, cy] = [x + 0.5, y + 0.5];
      const noise = cellNoise(x, y, design.seed + 3);
      const scale = joined
        ? 1
        : design.moduleSize * (1 - design.sizeVariation * noise * 0.6);
      units.push({
        role: "module",
        x: cx,
        y: cy,
        loops: loops.map((loop) =>
          place(loop, cx, cy, scale, joined ? 0 : design.rotation)
        ),
        rise: rise(cx, cy, size, design),
        cells: dark ? [[cx, cy]] : [],
      });
    }
  }
  return units;
}
