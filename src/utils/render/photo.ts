import { Design } from "@/types/design";
import { luminance } from "../color";
import { FINDER_SIZE, QrMatrix } from "../matrix";
import { rise, Unit } from "./layout";
import { box, circle, place } from "./path";
import { dither, Sampler } from "./picture";
import { isJoined, moduleLoops, NO_NEIGHBOURS } from "./shapes";

const HALFTONE_SPLIT = 3;
const HALO_REACH = 1;

const isInverted = (design: Design) =>
  luminance(design.ink) > luminance(design.paper);

/** Scanners find a code by its eyes, so nothing decorative may touch them. */
function isNearEye(matrix: QrMatrix, x: number, y: number): boolean {
  return matrix.eyes.some((eye) => {
    const reach = eye.size / 2 + (eye.size === FINDER_SIZE ? HALO_REACH : 0);
    return (
      Math.abs(x + 0.5 - eye.cx) < reach && Math.abs(y + 0.5 - eye.cy) < reach
    );
  });
}

export function halftoneUnits(
  matrix: QrMatrix,
  design: Design,
  sampler: Sampler,
  underLogo: (x: number, y: number) => boolean
): Unit[] {
  const split = HALFTONE_SPLIT;
  const fine = matrix.size * split;
  const inverted = isInverted(design);
  const isOn = dither(
    fine,
    (x, y) => {
      const value = sampler.luma((x + 0.5) / fine, (y + 0.5) / fine);
      return inverted ? 1 - value : value;
    },
    (x, y) => {
      const [cx, cy] = [Math.floor(x / split), Math.floor(y / split)];
      if (isNearEye(matrix, cx, cy) || underLogo(cx, cy)) return false;
      // The middle of each module is all a scanner reads, so it stays true.
      const isCentre = x % split === 1 && y % split === 1;
      return isCentre ? matrix.isDark(cx, cy) : null;
    }
  );
  const shape = isJoined(design.moduleShape) ? "square" : design.moduleShape;
  const loops = moduleLoops(shape, NO_NEIGHBOURS);
  const units: Unit[] = [];
  for (let y = 0; y < fine; y++) {
    for (let x = 0; x < fine; x++) {
      if (!isOn(x, y)) continue;
      const [px, py] = [(x + 0.5) / split, (y + 0.5) / split];
      units.push({
        role: "module",
        x: px,
        y: py,
        loops: loops.map((loop) =>
          place(loop, px, py, design.moduleSize / split, design.rotation)
        ),
        rise: rise(px, py, matrix.size, design),
        cells: [],
      });
    }
  }
  return units;
}

/** Soft plates and light dots that keep a code readable on top of a photo. */
export function backdropUnits(matrix: QrMatrix, design: Design): Unit[] {
  const units: Unit[] = matrix.eyes.map((eye) => {
    const half = eye.size / 2 + (eye.size === FINDER_SIZE ? HALO_REACH : 0);
    const outline =
      design.eyeFrame === "circle" || design.eyeFrame === "scallop"
        ? circle(half)
        : box(half, design.eyeFrame === "square" ? 0 : half * 0.5);
    return {
      role: "halo",
      x: eye.cx,
      y: eye.cy,
      loops: [place(outline, eye.cx, eye.cy)],
      rise: 0,
      cells: [],
    };
  });
  const shape = isJoined(design.moduleShape) ? "dot" : design.moduleShape;
  const loops = moduleLoops(shape, NO_NEIGHBOURS);
  for (let y = 0; y < matrix.size; y++) {
    for (let x = 0; x < matrix.size; x++) {
      if (matrix.isDark(x, y) || isNearEye(matrix, x, y)) continue;
      units.push({
        role: "light",
        x: x + 0.5,
        y: y + 0.5,
        loops: loops.map((loop) =>
          place(loop, x + 0.5, y + 0.5, design.moduleSize, design.rotation)
        ),
        rise: 0,
        cells: [],
      });
    }
  }
  return units;
}
