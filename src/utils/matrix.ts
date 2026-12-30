import qrcode from "qrcode-generator";
import { ErrorCorrection } from "@/types/design";

/** A finder (size 7) or alignment (size 5) pattern. */
export interface Eye {
  cx: number;
  cy: number;
  size: number;
  /** Quarter turns that point a directional frame at the middle of the code. */
  turn: number;
}

export interface QrMatrix {
  size: number;
  eyes: Eye[];
  isDark: (x: number, y: number) => boolean;
  isEye: (x: number, y: number) => boolean;
}

export const FINDER_SIZE = 7;
const ALIGNMENT_SIZE = 5;

// The encoder defaults to Latin-1, which breaks emoji and non-Latin text.
qrcode.stringToBytes = (text) => Array.from(new TextEncoder().encode(text));

/** Alignment pattern centres along one axis (ISO/IEC 18004, annex E). */
function alignmentPositions(version: number, size: number): number[] {
  if (version === 1) return [];
  const count = Math.floor(version / 7) + 2;
  const step =
    version === 32 ? 26 : Math.ceil((version * 4 + 4) / (count * 2 - 2)) * 2;
  const positions = [6];
  for (let i = count - 2; i >= 0; i--) positions.push(size - 7 - i * step);
  return positions;
}

function findEyes(size: number): Eye[] {
  const near = FINDER_SIZE / 2;
  const far = size - near;
  const eyes: Eye[] = [
    { cx: near, cy: near, size: FINDER_SIZE, turn: 0 },
    { cx: far, cy: near, size: FINDER_SIZE, turn: 1 },
    { cx: near, cy: far, size: FINDER_SIZE, turn: 3 },
  ];
  const positions = alignmentPositions((size - 17) / 4, size);
  const [first, last] = [positions[0], positions[positions.length - 1]];
  for (const y of positions) {
    for (const x of positions) {
      const onFinder =
        (x === first && y === first) ||
        (x === first && y === last) ||
        (x === last && y === first);
      if (onFinder) continue;
      eyes.push({ cx: x + 0.5, cy: y + 0.5, size: ALIGNMENT_SIZE, turn: 0 });
    }
  }
  return eyes;
}

/** Throws when the text does not fit in the largest QR code. */
export function createMatrix(text: string, level: ErrorCorrection): QrMatrix {
  const qr = qrcode(0, level);
  qr.addData(text);
  qr.make();
  const size = qr.getModuleCount();
  const eyes = findEyes(size);
  const eyeCells = new Set<number>();
  for (const eye of eyes) {
    const half = eye.size / 2;
    for (let y = eye.cy - half; y < eye.cy + half; y++) {
      for (let x = eye.cx - half; x < eye.cx + half; x++) {
        eyeCells.add(y * size + x);
      }
    }
  }
  const inside = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < size && y < size;
  return {
    size,
    eyes,
    isDark: (x, y) => inside(x, y) && qr.isDark(y, x),
    isEye: (x, y) => inside(x, y) && eyeCells.has(y * size + x),
  };
}
