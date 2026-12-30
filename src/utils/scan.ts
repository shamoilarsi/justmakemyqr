import { readBarcodes } from "zxing-wasm/reader";

/** Lowering contrast pulls every colour towards this level. */
export const MID_GREY = 128;

/** Reads a QR code from raw pixels; light-on-dark and tilted codes included. */
export async function readCode(pixels: ImageData): Promise<string | null> {
  const [result] = await readBarcodes(pixels, {
    formats: ["QRCode"],
    tryHarder: true,
    maxNumberOfSymbols: 1,
  });
  return result?.text ?? null;
}

export interface ScanCondition {
  id: "near" | "far" | "dim";
  label: string;
  /**
   * Widths of the images the scanner sees, in pixels. A phone reads a stream
   * of frames as the hand moves, so one readable frame is enough.
   */
  frames: number[];
  /** Softening from a phone lens, in pixels. */
  blur: number;
  /** 1 is full contrast; lower mimics a dark room or washed-out print. */
  contrast: number;
}

export const SCAN_CONDITIONS: ScanCondition[] = [
  { id: "near", label: "Up close", frames: [480, 620], blur: 0.8, contrast: 1 },
  { id: "far", label: "From afar", frames: [200, 230], blur: 0.4, contrast: 1 },
  { id: "dim", label: "Low light", frames: [360, 460], blur: 1, contrast: 0.35 },
];
