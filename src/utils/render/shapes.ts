import { EyeFrame, EyePupil, LogoPlate, ModuleShape } from "@/types/design";
import { box, circle, Loop, place, Point, polygon, reverse, roundedRect } from "./path";

/** Which of the eight surrounding cells are dark, clockwise from the top. */
export interface Neighbours {
  n: boolean;
  ne: boolean;
  e: boolean;
  se: boolean;
  s: boolean;
  sw: boolean;
  w: boolean;
  nw: boolean;
}

export const NO_NEIGHBOURS: Neighbours = {
  n: false, ne: false, e: false, se: false,
  s: false, sw: false, w: false, nw: false,
};

const HALF = 0.5;
const LINE_HALF_WIDTH = 0.37;
const WIRE_HALF_WIDTH = 0.17;
const NODE_RADIUS = 0.36;
/** Radius of the web that fills inside corners of the fluid shape. */
const FILLET = 0.32;

/** Shapes that merge with their neighbours, so size and rotation don't apply. */
const JOINED: ReadonlySet<ModuleShape> = new Set<ModuleShape>([
  "fluid",
  "rows",
  "columns",
  "circuit",
]);

export const isJoined = (shape: ModuleShape) => JOINED.has(shape);

function regular(sides: number, radius: number, offset = -90): Loop {
  return polygon(
    Array.from({ length: sides }, (_, i): Point => {
      const angle = ((offset + (i * 360) / sides) * Math.PI) / 180;
      return [radius * Math.cos(angle), radius * Math.sin(angle)];
    })
  );
}

function star(points: number, outer: number, inner: number): Loop {
  return polygon(
    Array.from({ length: points * 2 }, (_, i): Point => {
      const angle = -Math.PI / 2 + (i * Math.PI) / points;
      const radius = i % 2 ? inner : outer;
      return [radius * Math.cos(angle), radius * Math.sin(angle)];
    })
  );
}

/** A round outline with bulging lobes, like a biscuit or a flower. */
function scallop(lobes: number, radius: number, depth: number): Loop {
  const at = (angle: number, r: number): Point => [
    r * Math.sin(angle),
    -r * Math.cos(angle),
  ];
  const step = (Math.PI * 2) / lobes;
  const valley = radius * (1 - depth);
  // Overshoot so the curve itself, not its control points, reaches `radius`.
  const control = radius + (radius - valley) / 3;
  return {
    start: at(-step / 2, valley),
    segments: Array.from({ length: lobes }, (_, i) => {
      const middle = i * step;
      return [
        at(middle - step * 0.38, control),
        at(middle + step * 0.38, control),
        at(middle + step / 2, valley),
      ];
    }),
  };
}

function heart(size: number): Loop {
  const s = size;
  return {
    start: [0, -0.3 * s],
    segments: [
      [[0.16 * s, -0.62 * s], [0.56 * s, -0.54 * s], [0.54 * s, -0.12 * s]],
      [[0.52 * s, 0.18 * s], [0.18 * s, 0.38 * s], [0, 0.54 * s]],
      [[-0.18 * s, 0.38 * s], [-0.52 * s, 0.18 * s], [-0.54 * s, -0.12 * s]],
      [[-0.56 * s, -0.54 * s], [-0.16 * s, -0.62 * s], [0, -0.3 * s]],
    ],
  };
}

function sparkle(radius: number): Loop {
  const r = radius;
  const c = radius * 0.24;
  return {
    start: [0, -r],
    segments: [
      [[c, -c], [c, -c], [r, 0]],
      [[c, c], [c, c], [0, r]],
      [[-c, c], [-c, c], [-r, 0]],
      [[-c, -c], [-c, -c], [0, -r]],
    ],
  };
}

function plus(): Loop {
  const [r, a] = [0.5, 0.19];
  return polygon([
    [-a, -r], [a, -r], [a, -a], [r, -a], [r, a], [a, a],
    [a, r], [-a, r], [-a, a], [-r, a], [-r, -a], [-a, -a],
  ]);
}

function fluid(near: Neighbours): Loop {
  const corner = (a: boolean, b: boolean) => (a || b ? 0 : HALF);
  return roundedRect(-HALF, -HALF, HALF, HALF, [
    corner(near.n, near.w),
    corner(near.n, near.e),
    corner(near.s, near.e),
    corner(near.s, near.w),
  ]);
}

/** Small webs drawn on a light cell where three dark cells meet at a corner. */
export function fluidFillets(near: Neighbours): Loop[] {
  const web: Loop = {
    start: [-HALF, -HALF],
    segments: [
      [[-HALF + FILLET, -HALF]],
      [
        [-HALF + FILLET * 0.45, -HALF],
        [-HALF, -HALF + FILLET * 0.45],
        [-HALF, -HALF + FILLET],
      ],
    ],
  };
  const corners = [
    near.n && near.w && near.nw,
    near.n && near.e && near.ne,
    near.s && near.e && near.se,
    near.s && near.w && near.sw,
  ];
  return corners.flatMap((filled, i) =>
    filled ? [place(web, 0, 0, 1, i * 90)] : []
  );
}

function line(before: boolean, after: boolean, vertical: boolean): Loop {
  const w = LINE_HALF_WIDTH;
  const [a, b] = [before ? 0 : w, after ? 0 : w];
  return vertical
    ? roundedRect(-w, -HALF, w, HALF, [a, a, b, b])
    : roundedRect(-HALF, -w, HALF, w, [a, b, b, a]);
}

function circuit(near: Neighbours): Loop[] {
  const w = WIRE_HALF_WIDTH;
  const loops = [circle(NODE_RADIUS)];
  if (near.e) loops.push(roundedRect(0, -w, HALF, w, 0));
  if (near.w) loops.push(roundedRect(-HALF, -w, 0, w, 0));
  if (near.s) loops.push(roundedRect(-w, 0, w, HALF, 0));
  if (near.n) loops.push(roundedRect(-w, -HALF, w, 0, 0));
  return loops;
}

/** Outline of one dark module, centred on the origin in a 1 x 1 cell. */
export function moduleLoops(shape: ModuleShape, near: Neighbours): Loop[] {
  switch (shape) {
    case "square":
    case "bricks":
      return [box(HALF)];
    case "rounded":
      return [box(HALF, 0.2)];
    case "dot":
      return [circle(HALF)];
    case "diamond":
      return [regular(4, 0.62)];
    case "star":
      return [star(5, 0.62, 0.34)];
    case "sparkle":
      return [sparkle(0.68)];
    case "heart":
      return [heart(1)];
    case "hexagon":
      return [regular(6, 0.54)];
    case "plus":
      return [plus()];
    case "leaf":
      return [roundedRect(-HALF, -HALF, HALF, HALF, [HALF, 0, HALF, 0])];
    case "fluid":
      return [fluid(near)];
    case "rows":
      return [line(near.w, near.e, false)];
    case "columns":
      return [line(near.n, near.s, true)];
    case "circuit":
      return circuit(near);
  }
}

function frameOutline(shape: EyeFrame, radius: number, inner: boolean): Loop {
  switch (shape) {
    case "square":
    case "modules":
      return box(radius);
    case "rounded":
      return box(radius, inner ? radius * 0.4 : radius * 0.55);
    case "circle":
      return circle(radius);
    case "drop": {
      const r = inner ? radius * 0.75 : radius * 0.85;
      return roundedRect(-radius, -radius, radius, radius, [r, r, 0, r]);
    }
    case "octagon":
      return regular(8, radius / Math.cos(Math.PI / 8), -112.5);
    case "scallop":
      return inner ? circle(radius) : scallop(12, radius + 0.2, 0.08);
  }
}

/** Ring of a finder (size 7) or alignment (size 5) pattern, one module thick. */
export function eyeFrameLoops(shape: EyeFrame, size: number): Loop[] {
  return [
    frameOutline(shape, size / 2, false),
    reverse(frameOutline(shape, size / 2 - 1, true)),
  ];
}

/** Centre of a finder pattern, drawn in a unit cell and scaled by the caller. */
export function pupilLoop(shape: EyePupil): Loop {
  switch (shape) {
    case "square":
      return box(HALF);
    case "rounded":
      return box(HALF, 0.17);
    case "circle":
      return circle(HALF);
    case "diamond":
      return regular(4, 0.64);
    case "star":
      return star(5, 0.64, 0.38);
    case "heart":
      return heart(1.08);
    case "flower":
      return scallop(6, 0.55, 0.2);
    case "hexagon":
      return regular(6, 0.55);
  }
}

export function plateLoop(plate: Exclude<LogoPlate, "none">, half: number): Loop {
  if (plate === "circle") return circle(half);
  return box(half, plate === "rounded" ? half * 0.4 : 0);
}
