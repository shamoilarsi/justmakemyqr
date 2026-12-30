import { useEffect, useState } from "react";
import { ScanReport, testImage } from "@/utils/scanTest";

const SETTLE_MS = 250;

/** Reads the finished image back, once changes settle. Null while testing. */
export function useScanTest(
  image: HTMLImageElement | null,
  text: string,
  surface: string
) {
  const [tested, setTested] = useState<{
    image: HTMLImageElement;
    text: string;
    surface: string;
    report: ScanReport;
  } | null>(null);

  useEffect(() => {
    if (!image) return;
    let isCurrent = true;
    const timer = setTimeout(async () => {
      try {
        const report = await testImage(image, text, surface);
        if (isCurrent) setTested({ image, text, surface, report });
      } catch (error) {
        console.error("Scan test failed", error);
      }
    }, SETTLE_MS);
    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [image, text, surface]);

  // A report on anything but the current code is out of date.
  const isFresh =
    tested?.image === image &&
    tested?.text === text &&
    tested?.surface === surface;
  return isFresh && tested ? tested.report : null;
}
