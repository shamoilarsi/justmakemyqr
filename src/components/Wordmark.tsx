import { ModuleShape } from "@/types/design";

/** Handjet's element-shape axis: the nearest match for each module shape. */
const DOT_SHAPE: Record<ModuleShape, number> = {
  square: 2,
  bricks: 3,
  rounded: 7,
  fluid: 7,
  rows: 7,
  columns: 7,
  circuit: 8,
  dot: 11,
  hexagon: 11,
  plus: 13,
  star: 13,
  diamond: 15,
  sparkle: 15,
  leaf: 15,
  heart: 16,
};

/** The name, set in a font made of modules that copy the current pattern. */
export default function Wordmark({ shape }: { shape: ModuleShape }) {
  return (
    <h1
      className="font-dots text-5xl leading-none font-bold lg:text-[5rem] lg:leading-[0.8]"
      style={{ fontVariationSettings: `"ELGR" 1, "ELSH" ${DOT_SHAPE[shape]}` }}
    >
      makemyqr
    </h1>
  );
}
