import { Design, FrameFont } from "@/types/design";
import { num, place, roundedRect, toPathData, polygon } from "./path";
import { Area } from "./layout";

export interface Canvas {
  x: number;
  y: number;
  width: number;
  height: number;
  /** Drawn beneath and above the code. */
  under: string;
  over: string;
}

/** Only fonts already on the device work inside a downloaded image. */
const FONT_STACKS: Record<FrameFont, string> = {
  sans: "Helvetica Neue, Helvetica, Arial, sans-serif",
  serif: "Georgia, Times New Roman, serif",
  mono: "Menlo, Consolas, Courier New, monospace",
  rounded: "ui-rounded, SF Pro Rounded, Nunito, Arial Rounded MT Bold, sans-serif",
  poster: "Impact, Haettenschweiler, Arial Narrow Bold, sans-serif",
};

/** Rough width of one character as a fraction of the font size. */
const CHARACTER_WIDTH: Record<FrameFont, number> = {
  sans: 0.6,
  serif: 0.56,
  mono: 0.62,
  rounded: 0.62,
  poster: 0.5,
};

export const escapeXml = (text: string) =>
  text.replace(
    /[<>&"']/g,
    (c) =>
      ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&#39;" })[c]!
  );

function fitText(text: string, font: FrameFont, width: number, limit: number) {
  const characters = Math.max(1, Array.from(text).length);
  return Math.min(limit, width / (characters * CHARACTER_WIDTH[font]));
}

function caption(design: Design, x: number, y: number, size: number): string {
  // dominant-baseline is ignored by some viewers, so centre by cap height.
  return `<text x="${num(x)}" y="${num(y + size * 0.35)}" ${textStyle(design, size)} text-anchor="middle">${escapeXml(design.frameText)}</text>`;
}

const textStyle = (design: Design, size: number) =>
  `font-family="${FONT_STACKS[design.frameFont]}" font-weight="700" font-size="${num(size)}" fill="${design.frameTextColor}"`;

function ring(design: Design, area: Area, centre: number): Canvas {
  const inner =
    design.silhouette === "circle" ? area.size / 2 : area.size * Math.SQRT1_2;
  const band = inner * 0.24;
  const outer = inner + band;
  const text = design.frameText.trim();
  const middle = inner + band * 0.5;
  const size = fitText(text, design.frameFont, middle * Math.PI * 0.9, band * 0.62);
  const arc = (id: string, radius: number, sweep: 0 | 1) =>
    `<path id="${id}" fill="none" d="M${num(centre - radius)} ${num(centre)}A${num(radius)} ${num(radius)} 0 0 ${sweep} ${num(centre + radius)} ${num(centre)}"/>`;
  const label = (id: string) =>
    `<text ${textStyle(design, size)} text-anchor="middle"><textPath href="#${id}" startOffset="50%">${escapeXml(text)}</textPath></text>`;
  return {
    x: centre - outer,
    y: centre - outer,
    width: outer * 2,
    height: outer * 2,
    under: `<circle cx="${num(centre)}" cy="${num(centre)}" r="${num(outer)}" fill="${design.frameColor}"/>`,
    over:
      `<defs>${arc("top", middle - size * 0.35, 1)}${arc("bottom", middle + size * 0.35, 0)}</defs>` +
      label("top") +
      label("bottom"),
  };
}

/** Surrounds the square drawing area with a caption, and grows the canvas to fit. */
export function buildFrame(design: Design, area: Area): Canvas {
  const { size, offset } = area;
  const start = -offset;
  const centre = start + size / 2;
  const plain = { x: start, y: start, width: size, height: size, under: "", over: "" };

  switch (design.frameStyle) {
    case "none":
      return plain;
    case "ring":
      return ring(design, area, centre);
    case "label":
    case "polaroid": {
      const isPhoto = design.frameStyle === "polaroid";
      const edge = size * (isPhoto ? 0.06 : 0.045);
      const foot = size * (isPhoto ? 0.24 : 0.2);
      const width = size + edge * 2;
      const height = size + edge + foot;
      const radius = isPhoto ? size * 0.012 : edge + design.cornerRadius * size;
      const text = fitText(design.frameText, design.frameFont, size * 0.92, size * 0.11);
      return {
        x: start - edge,
        y: start - edge,
        width,
        height,
        under: `<rect x="${num(start - edge)}" y="${num(start - edge)}" width="${num(width)}" height="${num(height)}" rx="${num(radius)}" fill="${design.frameColor}"/>`,
        over: caption(design, centre, start + size + foot / 2, text),
      };
    }
    case "bubble": {
      const gap = size * 0.07;
      const pill = size * 0.17;
      const y = start + size + gap;
      const text = fitText(design.frameText, design.frameFont, size * 0.84, pill * 0.56);
      const pointer = place(polygon([[0, -1], [0.8, 0.2], [-0.8, 0.2]]), centre, y, gap * 0.8);
      const body = roundedRect(start, y, start + size, y + pill, pill / 2);
      return {
        ...plain,
        height: size + gap + pill,
        under: `<path d="${toPathData([body, pointer])}" fill="${design.frameColor}"/>`,
        over: caption(design, centre, y + pill / 2, text),
      };
    }
  }
}
