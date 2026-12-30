import { Design } from "@/types/design";
import { ensureContrast, mix } from "../color";
import { cellNoise } from "../random";
import { num } from "./path";
import { Sampler } from "./picture";
import { Area, Unit } from "./layout";

const INK_ID = "ink";
const PAPER_ID = "paper";
/** Lowest contrast allowed when a module takes its colour from a photo. */
const PHOTO_CONTRAST = 4.5;
/** Stricter, because on a backdrop dark and light dots only have each other. */
const BACKDROP_CONTRAST = 9;

export interface Painter {
  defs: string;
  paperFill: string;
  /** A single flat colour, for shading 3D walls. */
  colorOf: (unit: Unit) => string;
  /** What a flat shape is filled with; may be a gradient reference. */
  fillOf: (unit: Unit) => string;
}

function gradientVector(angle: number, size: number) {
  const radians = (angle * Math.PI) / 180;
  const [dx, dy] = [Math.cos(radians), Math.sin(radians)];
  const reach = (size / 2) * (Math.abs(dx) + Math.abs(dy));
  return { dx, dy, reach };
}

function linearGradient(
  id: string,
  colors: [string, string],
  angle: number,
  size: number,
  centre: number
): string {
  const { dx, dy, reach } = gradientVector(angle, size);
  const end = (sign: number) =>
    [centre + sign * dx * reach, centre + sign * dy * reach].map(num);
  const [x1, y1] = end(-1);
  const [x2, y2] = end(1);
  return (
    `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">` +
    `<stop stop-color="${colors[0]}"/><stop offset="1" stop-color="${colors[1]}"/></linearGradient>`
  );
}

export function createPainter(
  design: Design,
  size: number,
  area: Area,
  sampler: Sampler | null
): Painter {
  const { ink, ink2, inkMode, paper, paper2 } = design;
  const centre = size / 2;
  const usesPhoto =
    sampler !== null && (design.pictureTint || design.pictureMode === "mosaic");
  // A backdrop also covers the quiet zone; other modes fit the code itself.
  const spread = design.pictureMode === "backdrop" ? area : { size, offset: 0 };

  const photoColor = (unit: Unit, against: string, towards: string) =>
    ensureContrast(
      sampler!.color(
        (unit.x + spread.offset) / spread.size,
        (unit.y + spread.offset) / spread.size
      ),
      against,
      towards,
      design.pictureMode === "backdrop" ? BACKDROP_CONTRAST : PHOTO_CONTRAST
    );

  const inkAt = (unit: Unit): string => {
    if (usesPhoto) return photoColor(unit, paper, ink);
    if (inkMode === "palette") {
      const { palette } = design;
      const pick = cellNoise(Math.floor(unit.x), Math.floor(unit.y), design.seed + 11);
      return palette[Math.floor(pick * palette.length)] ?? ink;
    }
    if (inkMode === "solid") return ink;
    const [dx, dy] = [unit.x - centre, unit.y - centre];
    if (inkMode === "radial") {
      return mix(ink, ink2, Math.min(1, Math.hypot(dx, dy) / (size * 0.7)));
    }
    const vector = gradientVector(design.inkAngle, size);
    const along = (dx * vector.dx + dy * vector.dy) / vector.reach;
    return mix(ink, ink2, Math.min(1, Math.max(0, (along + 1) / 2)));
  };

  const colorOf = (unit: Unit): string => {
    switch (unit.role) {
      case "halo":
      case "badge":
        return paper;
      case "light":
        return usesPhoto ? photoColor(unit, ink, paper) : paper;
      case "frame":
        return design.eyeMatchesInk ? inkAt(unit) : design.eyeColor;
      case "pupil":
        return design.eyeMatchesInk ? inkAt(unit) : design.pupilColor;
      case "module":
        return inkAt(unit);
    }
  };

  const isGradient =
    !usesPhoto && (inkMode === "linear" || inkMode === "radial");
  const usesInk = (unit: Unit) =>
    unit.role === "module" ||
    (design.eyeMatchesInk && (unit.role === "frame" || unit.role === "pupil"));

  let defs = "";
  if (isGradient) {
    defs +=
      inkMode === "linear"
        ? linearGradient(INK_ID, [ink, ink2], design.inkAngle, size, centre)
        : `<radialGradient id="${INK_ID}" gradientUnits="userSpaceOnUse" cx="${num(centre)}" cy="${num(centre)}" r="${num(size * 0.7)}"><stop stop-color="${ink}"/><stop offset="1" stop-color="${ink2}"/></radialGradient>`;
  }
  if (design.paperMode === "gradient") {
    defs += linearGradient(PAPER_ID, [paper, paper2], 90, area.size, centre);
  }

  return {
    defs,
    paperFill: design.paperMode === "gradient" ? `url(#${PAPER_ID})` : paper,
    colorOf,
    fillOf: (unit) =>
      isGradient && usesInk(unit) ? `url(#${INK_ID})` : colorOf(unit),
  };
}
