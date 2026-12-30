import { Design, Picture } from "@/types/design";
import { QrMatrix } from "../matrix";
import { EFFECT_ID, effectFilter } from "./effects";
import { createCamera, extrudeSlab, extrudeUnits } from "./extrude";
import { buildFrame } from "./frame";
import { box, circle, Loop, num, place, toPathData } from "./path";
import { coverBox, createSampler } from "./picture";
import { createPainter, Painter } from "./paint";
import { Area, measureArea, Unit } from "./layout";
import { buildUnits } from "./units";

const CLIP_ID = "plate";
const SEAM = 0.02;

/** Groups shapes by fill, so a one-colour code is a single path. */
function flatPaths(units: Unit[], painter: Painter): string {
  const groups = new Map<string, Loop[]>();
  for (const unit of units) {
    const fill = painter.fillOf(unit);
    const group = groups.get(fill);
    if (group) group.push(...unit.loops);
    else groups.set(fill, [...unit.loops]);
  }
  return [...groups]
    .map(
      ([fill, loops]) =>
        `<path d="${toPathData(loops)}" fill="${fill}" stroke="${fill}" stroke-width="${SEAM}"/>`
    )
    .join("");
}

function image(
  picture: Picture,
  at: { x: number; y: number; width: number; height: number },
  fit: "slice" | "meet"
): string {
  return `<image href="${picture.href}" x="${num(at.x)}" y="${num(at.y)}" width="${num(at.width)}" height="${num(at.height)}" preserveAspectRatio="xMidYMid ${fit}"/>`;
}

function backdrop(design: Design, area: Area, plate: Loop): string {
  if (!design.picture || design.pictureMode !== "backdrop") return "";
  const cover = coverBox(design.picture, design);
  const start = -area.offset;
  const d = toPathData([plate]);
  return (
    `<clipPath id="${CLIP_ID}"><path d="${d}"/></clipPath><g clip-path="url(#${CLIP_ID})">` +
    image(
      design.picture,
      {
        x: start + cover.x * area.size,
        y: start + cover.y * area.size,
        width: cover.width * area.size,
        height: cover.height * area.size,
      },
      "slice"
    ) +
    `</g><path d="${d}" fill="${design.paper}" opacity="${num(design.pictureWash)}"/>`
  );
}

function logo(design: Design, size: number): string {
  if (!design.logo) return "";
  const side = size * design.logoSize;
  const start = (size - side) / 2;
  const at = { x: start, y: start, width: side, height: side };
  return image(design.logo, at, "meet");
}

/** Draws the whole design as a standalone SVG document. */
export function renderSvg(
  matrix: QrMatrix,
  design: Design,
  pixelWidth: number
): string {
  const { size } = matrix;
  const area = measureArea(size, design);
  const sampler =
    design.picture && design.pictureMode !== "off"
      ? createSampler(design.picture, design)
      : null;
  const units = buildUnits(matrix, design, sampler);
  const painter = createPainter(design, size, area, sampler);
  const frame = buildFrame(design, area);

  const centre = size / 2;
  const half = area.size / 2;
  const plate = place(
    design.silhouette === "circle"
      ? circle(half)
      : box(half, design.cornerRadius * area.size),
    centre,
    centre
  );
  const isClear = design.paperMode === "transparent";
  const fill = isClear ? "none" : painter.paperFill;
  const below = units.filter((u) => u.role === "halo" || u.role === "light");
  const solid = units.filter((u) => u.role !== "halo" && u.role !== "light");
  const glow = (content: string) =>
    design.effect === "none"
      ? content
      : `<g filter="url(#${EFFECT_ID})">${content}</g>`;

  let scene: string;
  if (design.extrude) {
    const camera = createCamera(design, size, area);
    const floor = design.slab ? design.floor : fill;
    const ground = backdrop(design, area, plate) + flatPaths(below, painter);
    scene =
      (isClear ? "" : `<path d="${toPathData([plate])}" fill="${floor}"/>`) +
      (design.slab
        ? extrudeSlab(plate, isClear ? design.paper : fill, design, camera)
        : "") +
      (ground ? `<g transform="${camera.matrix(0)}">${ground}</g>` : "") +
      glow(extrudeUnits(solid, design, painter.colorOf, camera)) +
      `<g transform="${camera.matrix(design.height)}">${logo(design, size)}</g>`;
  } else {
    scene =
      `<path d="${toPathData([plate])}" fill="${fill}"/>` +
      backdrop(design, area, plate) +
      flatPaths(below, painter) +
      glow(flatPaths(solid, painter)) +
      logo(design, size);
  }

  const height = Math.round((pixelWidth * frame.height) / frame.width);
  const viewBox = [frame.x, frame.y, frame.width, frame.height].map(num).join(" ");
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${pixelWidth}" height="${height}" viewBox="${viewBox}">` +
    `<defs>${painter.defs}${effectFilter(design)}</defs>` +
    frame.under +
    scene +
    frame.over +
    `</svg>`
  );
}
