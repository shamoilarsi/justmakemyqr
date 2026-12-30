import { prepareZXingModule } from "zxing-wasm/reader";
import { createCanvas, svgToImage } from "./images";
import { MID_GREY, readCode, SCAN_CONDITIONS, ScanCondition } from "./scan";

prepareZXingModule({
  overrides: {
    // Serve the decoder from this site rather than the library's default CDN.
    locateFile: (path: string, prefix: string) =>
      path.endsWith(".wasm")
        ? new URL("zxing-wasm/reader/zxing_reader.wasm", import.meta.url).href
        : prefix + path,
  },
});

export type ScanReport = Record<ScanCondition["id"], boolean>;

export const countPasses = (report: ScanReport) =>
  Object.values(report).filter(Boolean).length;

/** Photographs the drawing the way a phone would in the given condition. */
function capture(
  image: HTMLImageElement,
  { blur, contrast }: ScanCondition,
  width: number,
  surface: string
): ImageData {
  const scale = width / image.naturalWidth;
  const { canvas, context } = createCanvas(width, image.naturalHeight * scale);
  context.fillStyle = surface;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.filter = `blur(${blur}px)`;
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  const shot = context.getImageData(0, 0, canvas.width, canvas.height);
  // Done by hand because Safari ignores canvas filters.
  for (let i = 0; i < shot.data.length; i++) {
    if (i % 4 !== 3) shot.data[i] = MID_GREY + (shot.data[i] - MID_GREY) * contrast;
  }
  return shot;
}

async function passes(
  image: HTMLImageElement,
  condition: ScanCondition,
  text: string,
  surface: string
): Promise<boolean> {
  for (const width of condition.frames) {
    const shot = capture(image, condition, width, surface);
    if ((await readCode(shot)) === text) return true;
  }
  return false;
}

/**
 * Checks that a drawing reads back as `text` in every condition.
 * `surface` is the colour the code will sit on, seen through clear areas.
 */
export async function testImage(
  image: HTMLImageElement,
  text: string,
  surface: string
): Promise<ScanReport> {
  const results = await Promise.all(
    SCAN_CONDITIONS.map(async (condition) => [
      condition.id,
      await passes(image, condition, text, surface),
    ])
  );
  return Object.fromEntries(results);
}

export const testSvg = async (svg: string, text: string, surface: string) =>
  testImage(await svgToImage(svg), text, surface);
