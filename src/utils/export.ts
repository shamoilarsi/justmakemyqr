import { createCanvas, loadImage } from "./images";

export const EXPORT_SIZES = [512, 1024, 2048, 4096];
export const DEFAULT_EXPORT_SIZE = 2048;
const FILE_NAME = "qr-code";

export const svgBlob = (svg: string) =>
  new Blob([svg], { type: "image/svg+xml" });

export async function svgToPng(svg: string): Promise<Blob> {
  const url = URL.createObjectURL(svgBlob(svg));
  try {
    const image = await loadImage(url);
    const { canvas, context } = createCanvas(image.naturalWidth, image.naturalHeight);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return await new Promise((resolve, reject) =>
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error("The image is too large."))),
        "image/png"
      )
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function download(blob: Blob, extension: "png" | "svg") {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${FILE_NAME}.${extension}`;
  link.click();
  // Safari reads the file after the click returns, so don't revoke it at once.
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Takes a promise because Safari only allows copying inside the click itself. */
export const copyPng = (png: Promise<Blob>) =>
  navigator.clipboard.write([new ClipboardItem({ "image/png": png })]);
