import { EyeFrame, EyePupil, ModuleShape } from "@/types/design";
import { FINDER_SIZE } from "@/utils/matrix";
import { circle, Loop, place, toPathData } from "@/utils/render/path";
import { neighboursOf } from "@/utils/render/modules";
import { eyeFrameLoops, fluidFillets, moduleLoops, pupilLoop } from "@/utils/render/shapes";

const SAMPLE = ["##.", ".##", "#.#"];
const isDark = (x: number, y: number) => SAMPLE[y]?.[x] === "#";

function sampleLoops(shape: ModuleShape): Loop[] {
  return SAMPLE.flatMap((row, y) =>
    Array.from(row).flatMap((_, x) => {
      const near = neighboursOf(x, y, isDark);
      const loops = isDark(x, y)
        ? moduleLoops(shape, near)
        : shape === "fluid"
          ? fluidFillets(near)
          : [];
      const scale = shape === "bricks" ? 0.86 : 1;
      return loops.map((loop) => place(loop, x + 0.5, y + 0.5, scale));
    })
  );
}

function Icon({ loops, box }: { loops: Loop[]; box: string }) {
  return (
    <svg viewBox={box} className="size-8" fill="currentColor" aria-hidden>
      <path d={toPathData(loops)} />
    </svg>
  );
}

export const ModuleIcon = ({ shape }: { shape: ModuleShape }) => (
  <Icon loops={sampleLoops(shape)} box="-.15 -.15 3.3 3.3" />
);

/** "Same as pattern" frames follow the module shape, so show separate dots. */
const DOTTED_FRAME = Array.from({ length: FINDER_SIZE ** 2 }, (_, i) => [
  (i % FINDER_SIZE) - 3,
  Math.floor(i / FINDER_SIZE) - 3,
])
  .filter(([x, y]) => Math.max(Math.abs(x), Math.abs(y)) === 3)
  .map(([x, y]) => place(circle(0.42), x, y));

export const FrameIcon = ({ shape }: { shape: EyeFrame }) => (
  <Icon
    loops={
      shape === "modules" ? DOTTED_FRAME : eyeFrameLoops(shape, FINDER_SIZE)
    }
    box="-3.8 -3.8 7.6 7.6"
  />
);

export const PupilIcon = ({ shape }: { shape: EyePupil }) => (
  <Icon loops={[pupilLoop(shape)]} box="-.8 -.8 1.6 1.6" />
);
