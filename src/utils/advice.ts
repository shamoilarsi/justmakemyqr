import { Design } from "@/types/design";
import { contrastRatio } from "./color";
import { isJoined } from "./render/shapes";

const LOW_CONTRAST = 4;
const LONG_TEXT = 120;

/** What to change first when a design is hard to scan. */
export function scanAdvice(design: Design, text: string): string {
  const usesPicture = design.picture && design.pictureMode !== "off";
  const inks =
    design.inkMode === "solid"
      ? [design.ink]
      : design.inkMode === "palette"
        ? design.palette
        : [design.ink, design.ink2];
  const lowest = Math.min(...inks.map((ink) => contrastRatio(ink, design.paper)));

  // Ordered by how often each one is the culprit.
  const checks: [boolean, string][] = [
    [lowest < LOW_CONTRAST, "Put more contrast between the pattern and the background."],
    [design.extrude && design.sideShade < 0.6, "Make the block sides paler."],
    [design.extrude && design.pitch < 50, "Tilt the view closer to straight down."],
    [design.extrude && design.height > 2, "Lower the block height."],
    [design.extrude && design.heightVariation > 0.3 && design.heightPattern !== "flat", "Even out the block heights."],
    [!!design.logo && design.logoSize > 0.24, "Make the logo smaller."],
    [design.effect !== "none" && design.effectStrength > 0.5, "Turn the effect strength down."],
    [!isJoined(design.moduleShape) && design.moduleSize < 0.7, "Make the modules bigger."],
    [!!usesPicture && design.pictureMode === "backdrop" && design.pictureWash < 0.3, "Fade the picture a little."],
    [design.margin < 2, "Widen the quiet zone."],
    [text.length > LONG_TEXT, "Shorten the content, so the code has fewer modules."],
    [design.ecLevel === "L" || design.ecLevel === "M", "Raise the error correction."],
  ];
  return (
    checks.find(([applies]) => applies)?.[1] ??
    "Try a simpler pattern, or start again from a look."
  );
}
