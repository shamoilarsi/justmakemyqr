import { Design, Picture } from "@/types/design";
import { Rgb, toHex } from "../color";

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Where a picture lands when it covers a unit square, after zoom and pan. */
export function coverBox(picture: Picture, design: Design): Box {
  const aspect = picture.width / picture.height;
  const width = Math.max(1, aspect) * design.pictureZoom;
  const height = Math.max(1, 1 / aspect) * design.pictureZoom;
  return {
    x: (1 - width) * design.pictureX,
    y: (1 - height) * design.pictureY,
    width,
    height,
  };
}

/** Reads picture colours at positions given as fractions (0..1) of the square. */
export function createSampler(picture: Picture, design: Design) {
  const { pixels } = picture;
  const area = coverBox(picture, design);
  const adjust = (channel: number) =>
    ((channel / 255 - 0.5) * design.pictureContrast +
      0.5 +
      design.pictureBrightness) *
    255;
  const clampIndex = (value: number, size: number) =>
    Math.min(size - 1, Math.max(0, Math.floor(value * size)));

  const rgb = (u: number, v: number): Rgb => {
    const x = clampIndex((u - area.x) / area.width, pixels.width);
    const y = clampIndex((v - area.y) / area.height, pixels.height);
    const i = (y * pixels.width + x) * 4;
    const alpha = pixels.data[i + 3] / 255;
    // Transparent areas read as white, the same as blank paper.
    const channel = (c: number) =>
      adjust(pixels.data[i + c] * alpha + 255 * (1 - alpha));
    return [channel(0), channel(1), channel(2)];
  };
  return {
    color: (u: number, v: number) => toHex(rgb(u, v)),
    luma: (u: number, v: number) => {
      const [r, g, b] = rgb(u, v);
      return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    },
  };
}

export type Sampler = ReturnType<typeof createSampler>;

/**
 * Floyd-Steinberg dithering. Cells with a `fixed` value keep it, and the error
 * that causes is spread to their neighbours so the picture still reads.
 */
export function dither(
  size: number,
  luma: (x: number, y: number) => number,
  fixed: (x: number, y: number) => boolean | null
): (x: number, y: number) => boolean {
  const values = new Float32Array(size * size);
  const dark = new Uint8Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) values[y * size + x] = luma(x, y);
  }
  const spread = (x: number, y: number, amount: number) => {
    if (x >= 0 && x < size && y < size) values[y * size + x] += amount;
  };
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = y * size + x;
      const isDark = fixed(x, y) ?? values[i] < 0.5;
      dark[i] = isDark ? 1 : 0;
      const error = Math.max(-1, Math.min(1, values[i] - (isDark ? 0 : 1)));
      spread(x + 1, y, (error * 7) / 16);
      spread(x - 1, y + 1, (error * 3) / 16);
      spread(x, y + 1, (error * 5) / 16);
      spread(x + 1, y + 1, error / 16);
    }
  }
  return (x, y) => dark[y * size + x] === 1;
}
