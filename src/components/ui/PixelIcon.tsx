/** 7 x 7 glyphs, drawn the way a QR code is: one square per dark cell. */
const GLYPHS = {
  start: "####### #.....# #.###.# #.###.# #.###.# #.....# #######",
  pattern: "#.#.#.# .#.#.#. #.#.#.# .#.#.#. #.#.#.# .#.#.#. #.#.#.#",
  color: "...#... ..###.. .#####. ####### ####### .#####. ..###..",
  picture: "####### #....## #....## #.#...# ####.## ####### #######",
  finish: "...#... ...#... ..###.. ####### ..###.. ...#... ...#...",
  frame: "####### #.....# #.###.# #.....# ####### ..##... ..#....",
  undo: "..#.... .##.... ######. .##...# ..#...# ......# ..####.",
  shuffle: "####### #.....# #.#...# #..#..# #...#.# #.....# #######",
  check: "....... ......# .....## #...##. ##.##.. .###... ..#....",
  cross: "#.....# ##...## .##.##. ..###.. .##.##. ##...## #.....#",
} as const;

export type GlyphName = keyof typeof GLYPHS;

export default function PixelIcon({
  name,
  className = "size-[21px]",
}: {
  name: GlyphName;
  className?: string;
}) {
  const path = GLYPHS[name]
    .split(" ")
    .flatMap((row, y) =>
      Array.from(row, (cell, x) => (cell === "#" ? `M${x} ${y}h1v1h-1z` : ""))
    )
    .join("");
  return (
    <svg
      viewBox="0 0 7 7"
      className={className}
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden
    >
      <path d={path} />
    </svg>
  );
}
