import { useState } from "react";
import { Design } from "@/types/design";
import { QrMatrix } from "@/utils/matrix";
import {
  copyPng,
  DEFAULT_EXPORT_SIZE,
  download,
  EXPORT_SIZES,
  svgToPng,
} from "@/utils/export";
import { svgBlob } from "@/utils/images";
import { renderSvg } from "@/utils/render";
import { countPasses, testSvg } from "@/utils/scanTest";
import ScanWarning from "./ScanWarning";

const NOTICE_MS = 2500;
const SECONDARY =
  "rounded-md bg-mist px-3 py-2 text-sm font-bold lg:px-4 lg:py-2.5 lg:text-base hover:bg-line disabled:opacity-50";

type ExportAction = "Download" | "Copy";

const FAILURE: Record<ExportAction, string> = {
  Download: "That didn’t work. Try a smaller size, or download the SVG.",
  Copy: "Your browser blocked copying. Download the PNG instead.",
};

interface Question {
  action: ExportAction;
  answer: (goAhead: boolean) => void;
}

/** True unless every test fails. If the scanner can't run, exports still work. */
async function scansSomewhere(svg: string, text: string, surface: string) {
  try {
    return countPasses(await testSvg(svg, text, surface)) > 0;
  } catch (error) {
    console.error("Scan test failed", error);
    return true;
  }
}

export default function ExportBar({
  matrix,
  design,
  text,
  advice,
  disabled,
}: {
  matrix: QrMatrix | null;
  design: Design;
  text: string;
  advice: string;
  disabled: boolean;
}) {
  const [size, setSize] = useState(DEFAULT_EXPORT_SIZE);
  const [notice, setNotice] = useState("");
  const [question, setQuestion] = useState<Question | null>(null);
  const isOff = disabled || !matrix;

  /** Tests the very file being exported, and asks first if it can't be read. */
  const run = async (
    action: ExportAction,
    done: string,
    save: (svg: Promise<string>) => Promise<void>
  ) => {
    let isCancelled = false;
    setNotice("Preparing…");
    const approve = async () => {
      const svg = renderSvg(matrix!, design, size);
      if (await scansSomewhere(svg, text, design.paper)) return svg;
      const goAhead = await new Promise<boolean>((answer) =>
        setQuestion({ action, answer })
      );
      setQuestion(null);
      if (goAhead) return svg;
      isCancelled = true;
      throw new Error("Cancelled");
    };
    try {
      await save(approve());
      setNotice(done);
    } catch {
      if (isCancelled) return setNotice("");
      setNotice(FAILURE[action]);
    }
    setTimeout(() => setNotice(""), NOTICE_MS);
  };

  return (
    <div className="flex flex-wrap items-center gap-1.5 lg:gap-2">
      <button
        type="button"
        disabled={isOff}
        onClick={() =>
          run("Download", "PNG downloaded", async (svg) =>
            download(await svgToPng(await svg), "png")
          )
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
        onClick={() =>
          run("Download", "SVG downloaded", async (svg) =>
            download(svgBlob(await svg), "svg")
          )
        }
        className={SECONDARY}
      >
        SVG
      </button>
      <button
        type="button"
        disabled={isOff}
        onClick={() =>
          run("Copy", "Copied", (svg) => copyPng(svg.then(svgToPng)))
        }
        className={SECONDARY}
      >
        Copy
      </button>
      <span role="status" className="text-sm text-soft">
        {notice}
      </span>
      {question && (
        <ScanWarning
          action={question.action}
          advice={advice}
          onAnswer={question.answer}
        />
      )}
    </div>
  );
}
