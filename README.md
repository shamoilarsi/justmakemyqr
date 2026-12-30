# makemyqr

A QR code studio for codes people want to look at. Turn a link, Wi-Fi login or contact card into a photo halftone, chrome, neon, a mosaic and more. Every design is test-scanned as you make it.

## What it does

- **Content**: links, text, Wi-Fi, contacts, email, calls, SMS, WhatsApp, places and events
- **Looks**: 16 starting points, plus a shuffle button that only shows designs it could scan
- **Pattern**: 15 module shapes (fluid, bricks, circuit, hearts and so on), 7 eye frames, 8 eye centres, square or round outline
- **Colour**: solid, linear, radial or mixed fills, separate eye colours, gradient or transparent backgrounds
- **Picture**: put a photo behind the code, dither it into a halftone, or colour the modules with it; add a logo or an emoji
- **Finishes**: shadow, puffy, chrome, neon, liquid, sketch, stamp, sticker and glitch
- **Frames**: label, speech bubble, polaroid, or text around a ring
- **Export**: PNG up to 4096 px, SVG, or copy to the clipboard

Everything runs in the browser. Content and images are never uploaded.

## Run it

```bash
yarn install
yarn dev
```

| Command      | What it does                                                          |
| ------------ | --------------------------------------------------------------------- |
| `yarn dev`   | Starts the app on http://localhost:3000                               |
| `yarn build` | Makes a production build                                              |
| `yarn lint`  | Runs ESLint                                                           |
| `yarn test`  | Renders every look and shape, then decodes them the way a phone would |

`yarn test some-folder` also saves a contact sheet of every look to that folder.

## How it works

[qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) does the encoding. All of the drawing is in `src/utils/render`, which turns a grid of modules and a `Design` into one SVG string:

1. `units.ts` breaks the code into pieces: modules, eyes, halftone dots, the logo plate
2. `paint.ts` picks the colour of each piece
3. `index.ts` draws the pieces flat, or `extrude.ts` projects them as 3D solids (switched off for now, see below)
4. `effects.ts` adds the finish as an SVG filter, and `frame.ts` adds the caption

The preview, PNG and SVG all come from that string, so they match. [zxing-wasm](https://github.com/Sec-ant/zxing-wasm) then reads the preview back at three simulated conditions: up close, from afar and in low light. The same test runs on the exact file being exported, and asks before saving one that fails everywhere.

3D blocks are finished but switched off. To bring them back, with their three looks, set `ENABLE_3D` to `true` in `src/constants/design.ts`.

To add a look, add an entry to `src/constants/looks.ts` and run `yarn test`.

The scan test is a good guide, not a guarantee. Try a printed code on a real phone before a big print run.
