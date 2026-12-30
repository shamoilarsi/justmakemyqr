import { Design } from "@/types/design";
import { QrMatrix } from "../matrix";
import { eyeUnits } from "./eyes";
import { badgeHalf, Unit } from "./layout";
import { createGrid, moduleUnits } from "./modules";
import { place } from "./path";
import { backdropUnits, halftoneUnits } from "./photo";
import { Sampler } from "./picture";
import { plateLoop } from "./shapes";

/** Breaks a design into its drawable pieces. */
export function buildUnits(
  matrix: QrMatrix,
  design: Design,
  sampler: Sampler | null
): Unit[] {
  const { size } = matrix;
  const grid = createGrid(matrix, design);
  const units: Unit[] = [];
  if (sampler && design.pictureMode === "backdrop") {
    units.push(...backdropUnits(matrix, design));
  }
  units.push(
    ...(sampler && design.pictureMode === "halftone"
      ? halftoneUnits(matrix, design, sampler, grid.underLogo)
      : moduleUnits(grid, size, design))
  );
  units.push(...eyeUnits(matrix, design));
  if (design.logo && design.logoPlate !== "none") {
    units.push({
      role: "badge",
      x: size / 2,
      y: size / 2,
      loops: [
        place(
          plateLoop(design.logoPlate, badgeHalf(size, design)),
          size / 2,
          size / 2
        ),
      ],
      rise: 1,
      cells: [],
    });
  }
  return units;
}
