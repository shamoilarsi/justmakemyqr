import { Design } from "@/types/design";
import { luminance, mix, WHITE } from "./color";

const INK_ON_LIGHT = 0.2;
const WHITE_ON_DARK = 0.76;

/** The colour behind the preview, taken from the design itself. */
export function stageColor(design: Design): string {
  // With no background, show the code on the surface it is meant for.
  if (design.paperMode === "transparent") return design.paper;
  // A slab's surroundings run straight into the stage, so the block stands free.
  const standsFree =
    design.extrude &&
    design.slab &&
    design.frameStyle === "none";
  if (standsFree) return design.floor;
  return luminance(design.ink) < luminance(design.paper)
    ? mix(design.paper, design.ink, INK_ON_LIGHT)
    : mix(design.paper, WHITE, WHITE_ON_DARK);
}
