import { Design } from "@/types/design";
import { QrMatrix } from "../matrix";
import { Unit } from "./layout";
import { neighboursOf } from "./modules";
import { place, Point } from "./path";
import { eyeFrameLoops, moduleLoops, pupilLoop } from "./shapes";

export function eyeUnits(matrix: QrMatrix, design: Design): Unit[] {
  const inRing = (x: number, y: number) =>
    matrix.eyes.some((eye) => {
      const reach = Math.max(
        Math.abs(x + 0.5 - eye.cx),
        Math.abs(y + 0.5 - eye.cy)
      );
      return Math.abs(reach - (eye.size - 1) / 2) < 0.1;
    });

  return matrix.eyes.flatMap((eye) => {
    const { cx, cy, size, turn } = eye;
    const units: Unit[] = [];
    const half = size / 2;
    const ringCells: Point[] = [];
    const pupilCells: Point[] = [];
    for (let y = cy - half; y < cy + half; y++) {
      for (let x = cx - half; x < cx + half; x++) {
        const reach = Math.max(Math.abs(x + 0.5 - cx), Math.abs(y + 0.5 - cy));
        if (reach > half - 1) ringCells.push([x, y]);
        else if (reach < half - 2) pupilCells.push([x, y]);
      }
    }
    const centre = ([x, y]: Point): Point => [x + 0.5, y + 0.5];

    if (design.eyeFrame === "modules") {
      for (const [x, y] of ringCells) {
        const near = neighboursOf(x, y, inRing);
        units.push({
          role: "frame",
          x: x + 0.5,
          y: y + 0.5,
          loops: moduleLoops(design.moduleShape, near).map((loop) =>
            place(loop, x + 0.5, y + 0.5)
          ),
          rise: 1,
          cells: [[x + 0.5, y + 0.5]],
        });
      }
    } else {
      units.push({
        role: "frame",
        x: cx,
        y: cy,
        loops: eyeFrameLoops(design.eyeFrame, size).map((loop) =>
          place(loop, cx, cy, 1, turn * 90)
        ),
        rise: 1,
        cells: ringCells.map(centre),
      });
    }
    units.push({
      role: "pupil",
      x: cx,
      y: cy,
      loops: [place(pupilLoop(design.eyePupil), cx, cy, size - 4)],
      rise: 1,
      cells: pupilCells.map(centre),
    });
    return units;
  });
}
