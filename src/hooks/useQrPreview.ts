import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { Design } from "@/types/design";
import { createMatrix, QrMatrix } from "@/utils/matrix";
import { loadImage } from "@/utils/images";
import { svgBlob } from "@/utils/export";
import { renderSvg } from "@/utils/render";

const PREVIEW_WIDTH = 1200;

/** Draws the design off screen, then swaps it in once decoded, so it never flickers. */
export function useQrPreview(text: string, design: Design) {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const latest = useDeferredValue(design);

  const matrix = useMemo((): QrMatrix | null => {
    try {
      return createMatrix(text, latest.ecLevel);
    } catch {
      return null; // The text is longer than any QR code can hold.
    }
  }, [text, latest.ecLevel]);

  useEffect(() => {
    if (!matrix) return;
    let isCurrent = true;
    const url = URL.createObjectURL(
      svgBlob(renderSvg(matrix, latest, PREVIEW_WIDTH))
    );
    loadImage(url)
      .then((loaded) => {
        if (isCurrent) setImage(loaded);
      })
      .catch((error) => console.error("Preview failed to draw", error))
      .finally(() => URL.revokeObjectURL(url));
    return () => {
      isCurrent = false;
    };
  }, [matrix, latest]);

  return { image, matrix, isTooLong: matrix === null };
}
