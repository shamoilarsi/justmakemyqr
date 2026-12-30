import { Design } from "@/types/design";
import { BLACK, mix, WHITE } from "../color";
import { circle, flatten, Loop, mapLoop, num, place, Point, toPathData } from "./path";
import { Area, Unit } from "./layout";

type Point3 = [number, number, number];

const CURVE_STEPS = 3;
const SLAB_CURVE_STEPS = 12;
/** Long walls are cut up so that sorting them by depth stays correct. */
const MAX_WALL = 1.05;
const STUD_RADIUS = 0.29;
const STUD_HEIGHT = 0.28;
/** Catches the light, so studs stand out from the brick below. */
const STUD_SHINE = 0.2;
const SHADOW_OPACITY = 0.2;
/** How much of the floor colour bounces onto the edge of the slab. */
const SLAB_TINT = 0.7;
/** Hairline that hides the gaps browsers leave between touching shapes. */
const SEAM = 0.03;

interface Item {
  depth: number;
  markup: string;
}

/** Orthographic camera looking down at the code, fitted to the drawing area. */
export function createCamera(design: Design, size: number, area: Area) {
  const yaw = (design.yaw * Math.PI) / 180;
  const pitch = (design.pitch * Math.PI) / 180;
  const [cosY, sinY] = [Math.cos(yaw), Math.sin(yaw)];
  const [cosP, sinP] = [Math.cos(pitch), Math.sin(pitch)];
  const centre = size / 2;
  const slabDepth = design.slab ? Math.max(1, design.height * 0.8 + 0.8) : 0;

  const turn = (x: number, y: number): Point => [
    x * cosY - y * sinY,
    x * sinY + y * cosY,
  ];
  const raw = ([x, y, z]: Point3): Point => {
    const [tx, ty] = turn(x - centre, y - centre);
    return [tx, ty * sinP - z * cosP];
  };

  const [near, far] = [-area.offset, size + area.offset];
  const half = area.size / 2;
  const outline: Point[] =
    design.silhouette === "circle"
      ? flatten(place(circle(half), centre, centre), 8)
      : [[near, near], [far, near], [far, far], [near, far]];
  const top = design.height + (design.studs ? STUD_HEIGHT : 0);
  const bounds = outline.flatMap(([x, y]) => [
    raw([x, y, -slabDepth]),
    raw([x, y, top]),
  ]);
  const xs = bounds.map((p) => p[0]);
  const ys = bounds.map((p) => p[1]);
  const [minX, maxX] = [Math.min(...xs), Math.max(...xs)];
  const [minY, maxY] = [Math.min(...ys), Math.max(...ys)];
  const padding = design.slab ? 0.96 : 1;
  const scale = (area.size * padding) / Math.max(maxX - minX, maxY - minY);
  const midX = (minX + maxX) / 2;
  const midY = (minY + maxY) / 2;

  const project = (p: Point3): Point => {
    const [x, y] = raw(p);
    return [centre + (x - midX) * scale, centre + (y - midY) * scale];
  };
  return {
    slabDepth,
    project,
    /** Distance towards the viewer; larger is nearer. */
    depth: (x: number, y: number) => turn(x - centre, y - centre)[1],
    turn,
    unturn: (x: number, y: number): Point => [
      x * cosY + y * sinY,
      -x * sinY + y * cosY,
    ],
    lift: (loops: Loop[], z: number) =>
      loops.map((loop) => mapLoop(loop, ([x, y]) => project([x, y, z]))),
    /** SVG matrix that lays flat artwork on the plane at height z. */
    matrix: (z: number) => {
      const o = project([0, 0, z]);
      const i = project([1, 0, z]);
      const j = project([0, 1, z]);
      const values = [i[0] - o[0], i[1] - o[1], j[0] - o[0], j[1] - o[1], o[0], o[1]];
      return `matrix(${values.map((v) => v.toFixed(5)).join(" ")})`;
    },
  };
}

export type Camera = ReturnType<typeof createCamera>;

const face = (d: string, fill: string) =>
  `<path fill-rule="evenodd" d="${d}" fill="${fill}" stroke="${fill}" stroke-width="${SEAM}"/>`;

/** The sides of a prism that face the viewer, lit from the left. */
function walls(
  loops: Loop[],
  z0: number,
  z1: number,
  color: string,
  camera: Camera,
  /** Contrast between lit and unlit sides, 0 to 1. */
  relief = 1,
  curveSteps = CURVE_STEPS
): Item[] {
  const items: Item[] = [];
  for (const loop of loops) {
    const points = flatten(loop, curveSteps);
    points.forEach((from, i) => {
      const to = points[(i + 1) % points.length];
      const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
      const length = Math.hypot(dx, dy);
      if (length < 1e-6) return;
      const [nx, ny] = camera.turn(dy / length, -dx / length);
      if (ny <= 1e-6) return;
      const fill = mix(color, BLACK, (0.06 + 0.16 * (nx + 1)) * relief);
      const pieces = Math.ceil(length / MAX_WALL);
      for (let k = 0; k < pieces; k++) {
        const at = (t: number): Point => [from[0] + dx * t, from[1] + dy * t];
        const [ax, ay] = at(k / pieces);
        const [bx, by] = at((k + 1) / pieces);
        const quad = (
          [[ax, ay, z1], [bx, by, z1], [bx, by, z0], [ax, ay, z0]] as Point3[]
        ).map(camera.project);
        items.push({
          depth: camera.depth((ax + bx) / 2, (ay + by) / 2),
          markup: face(
            `M${quad.map((p) => p.map(num).join(" ")).join("L")}Z`,
            fill
          ),
        });
      }
    });
  }
  return items;
}

const byDepth = (a: Item, b: Item) => a.depth - b.depth;
const join = (items: Item[]) =>
  [...items].sort(byDepth).map((item) => item.markup).join("");

/** One merged ground shadow, so overlapping shadows never darken twice. */
function shadow(units: Unit[], design: Design, camera: Camera): string {
  const [sx, sy] = camera.unturn(0.75, -0.3);
  let d = "";
  for (const unit of units) {
    const reach = design.height * unit.rise;
    const cast = ([x, y]: Point): Point =>
      camera.project([x + sx * reach, y + sy * reach, 0]);
    const ground = ([x, y]: Point): Point => camera.project([x, y, 0]);
    d += toPathData(unit.loops.flatMap((l) => [mapLoop(l, ground), mapLoop(l, cast)]));
    for (const loop of unit.loops) {
      const points = flatten(loop, 2);
      points.forEach((from, i) => {
        const to = points[(i + 1) % points.length];
        const quad = [ground(from), ground(to), cast(to), cast(from)];
        const area = quad.reduce((sum, p, k) => {
          const q = quad[(k + 1) % 4];
          return sum + p[0] * q[1] - q[0] * p[1];
        }, 0);
        if (area < 0) quad.reverse();
        d += `M${quad.map((p) => p.map(num).join(" ")).join("L")}Z`;
      });
    }
  }
  return `<path d="${d}" fill="${BLACK}" opacity="${SHADOW_OPACITY}"/>`;
}

export function extrudeSlab(
  outline: Loop,
  fill: string,
  design: Design,
  camera: Camera
): string {
  const sides = design.slab
    ? join(
        walls(
          [outline],
          -camera.slabDepth,
          0,
          mix(design.paper, design.floor, SLAB_TINT),
          camera,
          1,
          SLAB_CURVE_STEPS
        )
      )
    : "";
  return sides + face(toPathData(camera.lift([outline], 0)), fill);
}

export function extrudeUnits(
  units: Unit[],
  design: Design,
  colorOf: (unit: Unit) => string,
  camera: Camera
): string {
  const items: Item[] = [];
  const tops: Item[] = [];
  const crowns: Item[] = [];
  const { sideShade } = design;
  // Pale sides pass for blank paper to a scanner, so don't shade them back down.
  const relief = 1 - 0.6 * Math.max(0, sideShade);

  for (const unit of units) {
    const color = colorOf(unit);
    const side =
      sideShade < 0
        ? mix(color, BLACK, -sideShade)
        : mix(color, design.paper, sideShade);
    const z = design.height * unit.rise;
    const depth = camera.depth(unit.x, unit.y);
    const sides = walls(unit.loops, 0, z, side, camera, relief);
    const top = {
      depth,
      markup: face(toPathData(camera.lift(unit.loops, z)), color),
    };
    const studs = design.studs
      ? unit.cells.map(([x, y]) => {
          const loops = [place(circle(STUD_RADIUS), x, y)];
          return {
            depth: camera.depth(x, y),
            markup:
              join(walls(loops, z, z + STUD_HEIGHT, side, camera, relief)) +
              face(
                toPathData(camera.lift(loops, z + STUD_HEIGHT)),
                mix(color, WHITE, STUD_SHINE)
              ),
          };
        })
      : [];

    // Everything at full height shares one plane above every wall, so those
    // tops can simply go last. Shorter blocks may be hidden by nearer ones.
    if (unit.rise === 1) {
      items.push(...sides);
      tops.push(top);
      crowns.push(...studs);
    } else {
      items.push({ depth, markup: join(sides) + top.markup + join(studs) });
    }
  }
  return (
    (design.castShadow ? shadow(units, design, camera) : "") +
    join(items) +
    join(tops) +
    join(crowns)
  );
}
