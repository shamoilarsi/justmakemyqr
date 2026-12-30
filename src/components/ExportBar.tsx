import { useState } from "react";
import { Design } from "@/types/design";
import { QrMatrix } from "@/utils/matrix";
import {
  copyPng,
  DEFAULT_EXPORT_SIZE,
  download,
  EXPORT_SIZES,
  svgBlob,
  svgToPng,
} from "@/utils/export";
import { renderSvg } from "@/utils/render";

const NOTICE_MS = 2500;
const SECONDARY =
  "rounded-md bg-mist px-3 py-2 text-sm font-bold lg:px-4 lg:py-2.5 lg:text-base hover:bg-line disabled:opacity-50";

export default function ExportBar({
  matrix,
  design,
  disabled,
}: {
  matrix: QrMatrix | null;
  design: Design;
  disabled: boolean;
}) {
  const [size, setSize] = useState(DEFAULT_EXPORT_SIZE);
  const [notice, setNotice] = useState("");
  const isOff = disabled || !matrix;

  const run = async (action: () => Promise<void> | void, done: string) => {
    try {
      await action();
      setNotice(done);
    } catch {
      setNotice("That didn’t work. Try a smaller size, or download the SVG.");
    }
    setTimeout(() => setNotice(""), NOTICE_MS);
  };
  const draw = () => renderSvg(matrix!, design, size);

  return (
    <div className="flex flex-wrap items-center gap-1.5 lg:gap-2">
      <button
        type="button"
        disabled={isOff}
        onClick={() =>
          run(async () => download(await svgToPng(draw()), "png"), "PNG downloaded")
        }
        className="rounded-md bg-ink px-3 py-2 text-sm font-bold lg:px-5 lg:py-2.5 lg:text-base text-white hover:bg-[#2c2866] disabled:opacity-50"
      >
        Download PNG
      </button>
      <label className="sr-only" htmlFor="export-size">
        PNG width
      </label>
      <select
        id="export-size"
        value={size}
        onChange={(event) => setSize(Number(event.target.value))}
        className="rounded-md border border-line bg-panel px-1 py-2 text-sm tabular-nums lg:px-2 lg:py-2.5 lg:text-base"
      >
        {EXPORT_SIZES.map((option) => (
          <option key={option} value={option}>
            {option} px
          </option>
        ))}
      </select>
      <button
        type="button"
        disabled={isOff}
        onClick={() => run(() => download(svgBlob(draw()), "svg"), "SVG downloaded")}
        className={SECONDARY}
      >
        SVG
      </button>
      <button
        type="button"
        disabled={isOff}
        onClick={() => run(() => copyPng(svgToPng(draw())), "Copied")}
        className={SECONDARY}
      >
        Copy
      </button>
      <span role="status" className="text-sm text-soft">
        {notice}
      </span>
    </div>
  );
}
