import { Design } from "@/types/design";
import { cellNoise } from "../random";
import { Loop, Point } from "./path";

export type Role = "halo" | "light" | "module" | "frame" | "pupil" | "badge";

/** One drawable piece of the code, in module units with the code at 0..size. */
export interface Unit {
  role: Role;
  x: number;
  y: number;
  loops: Loop[];
  /** Fraction of the full block height, used by the 3D renderer. */
  rise: number;
  /** Centres of the cells this piece covers, for toy-brick studs. */
  cells: Point[];
}

export interface Area {
  /** Side of the square drawing area, quiet zone included. */
  size: number;
  /** Distance from the drawing area's edge to the code. */
  offset: number;
}

/** Clear ring kept between the real code and decorative filler. */
export const FILLER_GAP = 1;

export const circleRadius = (size: number) => size * Math.SQRT1_2 + FILLER_GAP;

export function measureArea(size: number, design: Design): Area {
  const half =
    design.silhouette === "circle" ? circleRadius(size) : size / 2;
  const total = (half + design.margin) * 2;
  return { size: total, offset: (total - size) / 2 };
}

export function badgeHalf(size: number, design: Design): number {
  return (size * design.logoSize) / 2 + design.logoPadding;
}

/** How tall a block stands, as a fraction of the full height. */
export function rise(x: number, y: number, size: number, design: Design): number {
  const distance = Math.hypot(x - size / 2, y - size / 2) / (size * 0.7);
  const level = {
    flat: 1,
    skyline: cellNoise(Math.floor(x), Math.floor(y), design.seed + 7),
    wave: 0.5 + 0.5 * Math.sin((x + y * 0.6) * 0.55),
    dome: 1 - distance,
    bowl: distance,
  }[design.heightPattern];
  return 1 - design.heightVariation * (1 - Math.max(0, Math.min(1, level)));
}
