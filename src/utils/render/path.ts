export type Point = [number, number];

/**
 * A closed outline. Each segment is one point (line) or three (cubic curve).
 * Solid outlines run clockwise on screen and holes run anticlockwise, which is
 * what lets the 3D renderer tell which way a wall faces.
 */
export interface Loop {
  start: Point;
  segments: Point[][];
}

/** Control-point distance that makes a cubic follow a quarter circle. */
const ARC = 0.5523;

export function polygon(points: Point[]): Loop {
  const [start, ...rest] = points;
  return { start, segments: rest.map((p) => [p]) };
}

/** Radii are ordered top-left, top-right, bottom-right, bottom-left. */
export function roundedRect(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  radii: number | [number, number, number, number]
): Loop {
  const limit = Math.min(x1 - x0, y1 - y0) / 2;
  const [tl, tr, br, bl] = (
    typeof radii === "number" ? [radii, radii, radii, radii] : radii
  ).map((r) => Math.min(r, limit));
  const k = 1 - ARC;
  const segments: Point[][] = [[[x1 - tr, y0]]];
  if (tr) segments.push([[x1 - tr * k, y0], [x1, y0 + tr * k], [x1, y0 + tr]]);
  segments.push([[x1, y1 - br]]);
  if (br) segments.push([[x1, y1 - br * k], [x1 - br * k, y1], [x1 - br, y1]]);
  segments.push([[x0 + bl, y1]]);
  if (bl) segments.push([[x0 + bl * k, y1], [x0, y1 - bl * k], [x0, y1 - bl]]);
  segments.push([[x0, y0 + tl]]);
  if (tl) segments.push([[x0, y0 + tl * k], [x0 + tl * k, y0], [x0 + tl, y0]]);
  return { start: [x0 + tl, y0], segments };
}

export function box(radius: number, corner = 0): Loop {
  return roundedRect(-radius, -radius, radius, radius, corner);
}

export function circle(radius: number): Loop {
  return box(radius, radius);
}

export function mapLoop(loop: Loop, fn: (p: Point) => Point): Loop {
  return {
    start: fn(loop.start),
    segments: loop.segments.map((segment) => segment.map(fn)),
  };
}

/** Scales, then rotates (degrees), then moves an outline. */
export function place(
  loop: Loop,
  x: number,
  y: number,
  scale = 1,
  degrees = 0
): Loop {
  const angle = (degrees * Math.PI) / 180;
  const cos = Math.cos(angle) * scale;
  const sin = Math.sin(angle) * scale;
  return mapLoop(loop, ([px, py]) => [
    x + px * cos - py * sin,
    y + px * sin + py * cos,
  ]);
}

export function reverse(loop: Loop): Loop {
  const segments: Point[][] = [];
  for (let i = loop.segments.length - 1; i >= 0; i--) {
    const previous = i === 0 ? [loop.start] : loop.segments[i - 1];
    const end = previous[previous.length - 1];
    const controls = loop.segments[i].slice(0, -1).reverse();
    segments.push([...controls, end]);
  }
  const last = loop.segments[loop.segments.length - 1];
  return { start: last[last.length - 1], segments };
}

/** Turns curves into short straight edges. */
export function flatten(loop: Loop, stepsPerCurve: number): Point[] {
  const points: Point[] = [loop.start];
  let from = loop.start;
  for (const segment of loop.segments) {
    if (segment.length === 1) {
      points.push(segment[0]);
      from = segment[0];
      continue;
    }
    const [a, b, end] = segment;
    for (let i = 1; i <= stepsPerCurve; i++) {
      const t = i / stepsPerCurve;
      const u = 1 - t;
      const at = (axis: 0 | 1) =>
        u * u * u * from[axis] +
        3 * u * u * t * a[axis] +
        3 * u * t * t * b[axis] +
        t * t * t * end[axis];
      points.push([at(0), at(1)]);
    }
    from = end;
  }
  return points;
}

export const num = (value: number) => String(Math.round(value * 1000) / 1000);

export function toPathData(loops: Loop[]): string {
  const pair = (p: Point) => `${num(p[0])} ${num(p[1])}`;
  return loops
    .map(
      (loop) =>
        `M${pair(loop.start)}` +
        loop.segments
          .map((s) => (s.length === 1 ? "L" : "C") + s.map(pair).join(" "))
          .join("") +
        "Z"
    )
    .join("");
}
