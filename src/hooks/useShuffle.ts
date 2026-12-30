import { useEffect, useState } from "react";
import { Design } from "@/types/design";
import { createMatrix } from "@/utils/matrix";
import { renderSvg } from "@/utils/render";
import { shuffleDesign } from "@/utils/restyle";
import { SCAN_CONDITIONS } from "@/utils/scan";
import { countPasses, testSvg } from "@/utils/scanTest";

const MAX_TRIES = 8;
/** Dense codes are slow to test, so settle for the best one found by then. */
const MAX_WAIT_MS = 2000;
const TEST_WIDTH = 640;

/**
 * Tries random designs off screen and returns the first that scans everywhere,
 * or else the one that passed most tests. Null if none scanned at all.
 */
async function findScannable(design: Design, text: string) {
  let best: Design | null = null;
  let bestPasses = 0;
  const deadline = performance.now() + MAX_WAIT_MS;
  for (let i = 0; i < MAX_TRIES && performance.now() < deadline; i++) {
    const candidate = shuffleDesign(design);
    const svg = renderSvg(
      createMatrix(text, candidate.ecLevel),
      candidate,
      TEST_WIDTH
    );
    const passes = countPasses(await testSvg(svg, text, candidate.paper));
    if (passes === SCAN_CONDITIONS.length) return candidate;
    if (passes > bestPasses) [best, bestPasses] = [candidate, passes];
  }
  return best;
}

export function useShuffle(
  design: Design,
  text: string,
  onFound: (design: Design) => void
) {
  const [isShuffling, setIsShuffling] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);

  // The message is out of date as soon as something changes.
  useEffect(() => setHasFailed(false), [design, text]);

  const shuffle = async () => {
    setIsShuffling(true);
    try {
      const found = await findScannable(design, text);
      setHasFailed(!found);
      if (found) onFound(found);
    } catch (error) {
      console.error("Shuffle failed", error);
      setHasFailed(true);
    } finally {
      setIsShuffling(false);
    }
  };

  return { shuffle, isShuffling, hasFailed };
}
