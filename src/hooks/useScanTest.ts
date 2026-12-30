import { useEffect, useState } from "react";
import { prepareZXingModule } from "zxing-wasm/reader";
import { createCanvas } from "@/utils/images";
import { MID_GREY, readCode, SCAN_CONDITIONS, ScanCondition } from "@/utils/scan";

const SETTLE_MS = 250;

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

/** Photographs the preview the way a phone would in the given condition. */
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
 * Reads the finished image back, once changes settle. Null while testing.
 * `surface` is the colour the code will sit on, seen through clear areas.
 */
export function useScanTest(
  image: HTMLImageElement | null,
  text: string,
  surface: string
) {
  const [report, setReport] = useState<ScanReport | null>(null);

  useEffect(() => {
    setReport(null);
    if (!image) return;
    let isCurrent = true;
    const timer = setTimeout(async () => {
      try {
        const results = await Promise.all(
          SCAN_CONDITIONS.map(async (condition) => [
            condition.id,
            await passes(image, condition, text, surface),
          ])
        );
        if (isCurrent) setReport(Object.fromEntries(results));
      } catch (error) {
        console.error("Scan test failed", error);
      }
    }, SETTLE_MS);
    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [image, text, surface]);

  return report;
}
