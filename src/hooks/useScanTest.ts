import { useEffect, useState } from "react";
import { ScanReport, testImage } from "@/utils/scanTest";

const SETTLE_MS = 250;

/** Reads the finished image back, once changes settle. Null while testing. */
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
        const result = await testImage(image, text, surface);
        if (isCurrent) setReport(result);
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
