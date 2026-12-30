import { SceneName } from "@/constants/looks";
import { Picture, PixelMap } from "@/types/design";

/** Big enough to print sharply, small enough to redraw while dragging. */
const MAX_SIDE = 1024;
const SAMPLE_SIDE = 192;
const EMOJI_SIDE = 256;
const JPEG_QUALITY = 0.88;
/** Vector files may not state a size, which browsers report as zero. */
const FALLBACK_SIDE = 512;

export async function loadImage(src: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}

export const svgBlob = (svg: string) =>
  new Blob([svg], { type: "image/svg+xml" });

export async function svgToImage(svg: string): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(svgBlob(svg));
  try {
    return await loadImage(url);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function createCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("This browser cannot draw images.");
  return { canvas, context };
}

function toPicture(source: CanvasImageSource, width: number, height: number): Picture {
  const draw = (limit: number) => {
    const scale = Math.min(1, limit / Math.max(width, height));
    const { canvas, context } = createCanvas(width * scale, height * scale);
    context.drawImage(source, 0, 0, canvas.width, canvas.height);
    return { canvas, context };
  };
  const small = draw(SAMPLE_SIDE);
  const pixels: PixelMap = small.context.getImageData(
    0, 0, small.canvas.width, small.canvas.height
  );
  const isOpaque = pixels.data.every((value, i) => i % 4 !== 3 || value === 255);
  const { canvas } = draw(MAX_SIDE);
  return {
    href: isOpaque
      ? canvas.toDataURL("image/jpeg", JPEG_QUALITY)
      : canvas.toDataURL("image/png"),
    width: canvas.width,
    height: canvas.height,
    pixels,
  };
}

async function pictureFrom(src: string): Promise<Picture> {
  const image = await loadImage(src);
  return toPicture(
    image,
    image.naturalWidth || FALLBACK_SIDE,
    image.naturalHeight || FALLBACK_SIDE
  );
}

export async function pictureFromFile(file: File): Promise<Picture> {
  const url = URL.createObjectURL(file);
  try {
    return await pictureFrom(url);
  } finally {
    URL.revokeObjectURL(url);
  }
}

const scenes = new Map<SceneName, Promise<Picture>>();

export function loadScene(name: SceneName): Promise<Picture> {
  const cached = scenes.get(name);
  if (cached) return cached;
  const loading = pictureFrom(`/scenes/${name}.svg`).then((picture) => ({
    ...picture,
    isSample: true,
  }));
  scenes.set(name, loading);
  loading.catch(() => scenes.delete(name));
  return loading;
}

/** Draws an emoji to pixels, so it looks the same wherever the file opens. */
export function pictureFromEmoji(emoji: string): Picture {
  const { canvas, context } = createCanvas(EMOJI_SIDE, EMOJI_SIDE);
  context.font = `${EMOJI_SIDE * 0.8}px sans-serif`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(emoji, EMOJI_SIDE / 2, EMOJI_SIDE * 0.54);
  return toPicture(canvas, EMOJI_SIDE, EMOJI_SIDE);
}
