/**
 * Renders every look, decodes it the way a scanner would, and checks the text
 * builders. Run with `yarn test`; pass a folder to also save a contact sheet.
 */
import assert from "node:assert/strict";
import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { prepareZXingModule } from "zxing-wasm/reader";
import { DEFAULT_DESIGN } from "@/constants/design";
import { Look, LOOKS } from "@/constants/looks";
import { Design, ModuleShape, Picture } from "@/types/design";
import { createMatrix } from "@/utils/matrix";
import { buildPayload } from "@/utils/payload";
import { renderSvg } from "@/utils/render";
import { shuffleDesign } from "@/utils/restyle";
import { MID_GREY, readCode, ScanCondition, SCAN_CONDITIONS } from "@/utils/scan";

/** Different lengths, because a design can suit one code size and not another. */
const TEXTS = [
  "https://example.com/launch",
  "https://example.com/hello-world",
  "https://shop.example.com/collections/spring?utm_source=poster&id=48213",
];
const RENDER_WIDTH = 640;
const SHUFFLES = 80;
const WASM = "node_modules/zxing-wasm/dist/reader/zxing_reader.wasm";

async function loadScene(name: string): Promise<Picture> {
  const source = sharp(path.join("public/scenes", `${name}.svg`));
  const { data, info } = await source
    .clone().resize(192).ensureAlpha().raw()
    .toBuffer({ resolveWithObject: true });
  const jpeg = await source.clone().jpeg().toBuffer();
  return {
    href: `data:image/jpeg;base64,${jpeg.toString("base64")}`,
    width: info.width,
    height: info.height,
    pixels: { width: info.width, height: info.height, data: new Uint8ClampedArray(data) },
  };
}

async function designOf(look: Look): Promise<Design> {
  const picture = look.scene ? await loadScene(look.scene) : null;
  return { ...DEFAULT_DESIGN, ...look.design, picture };
}

async function passes(
  png: Buffer,
  { frames, blur, contrast }: ScanCondition,
  text: string
): Promise<boolean> {
  for (const width of frames) {
    const { data, info } = await sharp(png)
      .resize(width)
      .blur(blur)
      .linear(contrast, MID_GREY * (1 - contrast))
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const image = {
      data: new Uint8ClampedArray(data),
      width: info.width,
      height: info.height,
    };
    if ((await readCode(image as ImageData)) === text) return true;
  }
  return false;
}

async function scan(design: Design, text = TEXTS[0]) {
  const matrix = createMatrix(text, design.ecLevel);
  const png = await sharp(Buffer.from(renderSvg(matrix, design, RENDER_WIDTH)))
    .flatten({ background: "#ffffff" })
    .png()
    .toBuffer();
  const reads = await Promise.all(
    SCAN_CONDITIONS.map((condition) => passes(png, condition, text))
  );
  return { png, reads };
}

function checkPayloads() {
  assert.equal(buildPayload("link", { url: "example.com" }), "https://example.com");
  assert.equal(buildPayload("link", { url: "localhost:3000" }), "https://localhost:3000");
  assert.equal(buildPayload("link", { url: "mailto:a@b.co" }), "mailto:a@b.co");
  assert.equal(buildPayload("wifi", { ssid: "" }), "");
  assert.equal(
    buildPayload("wifi", { ssid: "Cafe; Bar", password: 'a"b:c' }),
    'WIFI:T:WPA;S:Cafe\\; Bar;P:a\\"b\\:c;;'
  );
  assert.equal(
    buildPayload("whatsapp", { phone: "+44 7700 900123", message: "Hi & bye" }),
    "https://wa.me/447700900123?text=Hi%20%26%20bye"
  );
  assert.match(
    buildPayload("event", { title: "Launch", start: "2026-05-01T18:30" }),
    /DTSTART:20260501T183000/
  );
}

const mark = (reads: boolean[]) => reads.map((ok) => (ok ? "ok" : "--")).join(" ");

async function main() {
  checkPayloads();
  prepareZXingModule({
    overrides: { wasmBinary: readFileSync(WASM).buffer as ArrayBuffer },
  });
  const folder = process.argv[2];
  if (folder) mkdirSync(folder, { recursive: true });

  const failed: string[] = [];
  const looks = await Promise.all(
    LOOKS.map(async (look) => {
      const design = await designOf(look);
      const runs = await Promise.all(TEXTS.map((text) => scan(design, text)));
      return { look, runs };
    })
  );
  for (const { look, runs } of looks) {
    console.log(runs.map((run) => mark(run.reads)).join(" | "), look.name);
    if (!runs.every((run) => run.reads.every(Boolean))) failed.push(look.name);
  }

  const shapes: ModuleShape[] = [
    "square", "rounded", "dot", "diamond", "star", "sparkle", "heart",
    "hexagon", "plus", "leaf", "fluid", "rows", "columns", "circuit", "bricks",
  ];
  await Promise.all(
    shapes.map(async (moduleShape) => {
      const { reads } = await scan({ ...DEFAULT_DESIGN, moduleShape });
      console.log(mark(reads).padEnd(10), `shape: ${moduleShape}`);
      if (!reads.every(Boolean)) failed.push(moduleShape);
    })
  );

  // Seeded, so a failure can be reproduced.
  let state = 1;
  const random = () => (state = (state * 16807) % 2147483647) / 2147483647;
  const shuffled = Array.from({ length: SHUFFLES }, () =>
    shuffleDesign(DEFAULT_DESIGN, random)
  );
  const results = await Promise.all(shuffled.map((design) => scan(design)));
  results.forEach(({ reads }, i) => {
    if (reads[0]) return;
    const { moduleShape, effect, eyeFrame, eyePupil, inkMode, extrude, ink } = shuffled[i];
    failed.push(
      `shuffle ${i}: ${JSON.stringify({ moduleShape, effect, eyeFrame, eyePupil, inkMode, extrude, ink })}`
    );
  });
  console.log(`${results.filter((r) => r.reads.every(Boolean)).length}/${SHUFFLES} shuffles pass every condition`);

  if (folder) {
    const [columns, cell] = [5, 380];
    const tiles = await Promise.all(
      looks.map(async ({ runs }, i) => ({
        input: await sharp(runs[1].png)
          .resize(cell - 20, cell - 20, { fit: "contain", background: "#8892b0" })
          .toBuffer(),
        left: (i % columns) * cell + 10,
        top: Math.floor(i / columns) * cell + 10,
      }))
    );
    await sharp({
      create: {
        width: columns * cell,
        height: Math.ceil(looks.length / columns) * cell,
        channels: 3,
        background: "#8892b0",
      },
    }).composite(tiles).png().toFile(path.join(folder, "looks.png"));
  }
  assert.deepEqual(failed, [], "these designs are not reliable");
  console.log("All designs scan.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
