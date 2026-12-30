import { DEFAULT_DESIGN, ENABLE_3D } from "@/constants/design";
import { Look } from "@/constants/looks";
import { Swatch, SWATCHES } from "@/constants/palettes";
import {
  Design,
  Effect,
  EyeFrame,
  EyePupil,
  InkMode,
  ModuleShape,
  Picture,
} from "@/types/design";
import { luminance } from "./color";

const SHAPES: ModuleShape[] = [
  "square", "rounded", "dot", "star", "heart", "hexagon", "leaf", "fluid",
  "rows", "columns", "circuit", "bricks",
];
const FRAMES: EyeFrame[] = ["square", "rounded", "circle", "drop", "octagon", "scallop"];
const PUPILS: EyePupil[] = [
  "square", "rounded", "circle", "star", "heart", "flower", "hexagon",
];
const INK_MODES: InkMode[] = ["solid", "linear", "radial", "palette"];
const LIGHT_EFFECTS: Effect[] = ["none", "none", "shadow", "puffy", "liquid", "sketch", "sticker"];
const DARK_EFFECTS: Effect[] = ["none", "neon"];
const DEPTH_CHANCE = 0.35;
const MAX_SEED = 10_000;

/** The things people add themselves, which no restyle should throw away. */
const ownImages = (current: Design) => ({
  picture: current.picture,
  logo: current.logo,
  logoSize: current.logoSize,
  logoPlate: current.logoPlate,
  logoPadding: current.logoPadding,
});

/** `sample` stands in for looks that need a picture until one is added. */
export function applyLook(
  current: Design,
  look: Look,
  sample: Picture | null
): Design {
  return {
    ...DEFAULT_DESIGN,
    ...look.design,
    ...ownImages(current),
    picture:
      sample && (!current.picture || current.picture.isSample)
        ? sample
        : current.picture,
  };
}

export const swatchColors = (swatch: Swatch): Partial<Design> => ({
  ink: swatch.ink,
  ink2: swatch.ink2,
  palette: [swatch.ink, swatch.ink2, swatch.accent],
  eyeColor: swatch.ink,
  pupilColor: swatch.accent,
  paper: swatch.paper,
  floor: swatch.floor,
});

/** A random design from combinations that stay readable. Keeps images and text. */
export function shuffleDesign(current: Design, random = Math.random): Design {
  const pick = <T,>(options: T[]): T =>
    options[Math.floor(random() * options.length)];
  const swatch = pick(SWATCHES);
  const isDark = luminance(swatch.paper) < 0.2;
  const extrude = ENABLE_3D && random() < DEPTH_CHANCE;
  return {
    ...DEFAULT_DESIGN,
    ...ownImages(current),
    ...swatchColors(swatch),
    seed: Math.floor(random() * MAX_SEED),
    // Circuit wires are too thin to read from an angle.
    moduleShape: pick(
      extrude ? SHAPES.filter((shape) => shape !== "circuit") : SHAPES
    ),
    eyeFrame: pick(FRAMES),
    eyePupil: pick(PUPILS),
    eyeMatchesInk: random() < 0.4,
    inkMode: pick(INK_MODES),
    inkAngle: pick([0, 45, 90, 135]),
    cornerRadius: pick([0, 0.06, 0.14]),
    silhouette: random() < 0.2 ? "circle" : "square",
    extrude,
    pitch: 65,
    yaw: pick([-32, -20, 20, 32]),
    effect: extrude ? "none" : pick(isDark ? DARK_EFFECTS : LIGHT_EFFECTS),
    effectStrength: 0.4,
    frameStyle: current.frameStyle,
    frameText: current.frameText,
    frameFont: current.frameFont,
    frameColor: swatch.ink,
    frameTextColor: swatch.paper,
  };
}
