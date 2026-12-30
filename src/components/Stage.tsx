import { useQrPreview } from "@/hooks/useQrPreview";
import { useScanTest } from "@/hooks/useScanTest";
import { useShuffle } from "@/hooks/useShuffle";
import { Design } from "@/types/design";
import { scanAdvice } from "@/utils/advice";
import { stageColor } from "@/utils/stage";
import ExportBar from "./ExportBar";
import Preview from "./Preview";
import ScanReport from "./ScanReport";
import PixelIcon, { GlyphName } from "./ui/PixelIcon";

interface StageProps {
  text: string;
  /** True while the preview shows sample content instead of the user's own. */
  isSample: boolean;
  design: Design;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onChange: (patch: Partial<Design>) => void;
}

function ToolButton({
  icon,
  label,
  flip = false,
  disabled = false,
  onClick,
}: {
  icon: GlyphName;
  label: string;
  flip?: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="flex items-center gap-2 rounded-md bg-panel px-3 py-2 text-sm font-bold hover:bg-mist disabled:opacity-50"
    >
      <PixelIcon name={icon} className={`size-3.5 ${flip ? "-scale-x-100" : ""}`} />
      {label}
    </button>
  );
}

export default function Stage(props: StageProps) {
  const { text, isSample, design, onChange } = props;
  const { image, matrix, isTooLong } = useQrPreview(text, design);
  const report = useScanTest(image, text, design.paper);
  const { shuffle, isShuffling, hasFailed } = useShuffle(design, text, onChange);
  const advice = scanAdvice(design, text);

  return (
    <main
      className="top-0 z-10 flex h-[56dvh] min-h-88 min-w-0 shrink-0 flex-col transition-colors duration-300 lg:h-dvh lg:shrink lg:grow max-lg:tall:sticky"
      style={{ backgroundColor: stageColor(design) }}
    >
      <div className="flex justify-end gap-2 p-2.5 lg:p-5">
        <ToolButton icon="undo" label="Undo" disabled={!props.canUndo} onClick={props.onUndo} />
        <ToolButton icon="undo" label="Redo" flip disabled={!props.canRedo} onClick={props.onRedo} />
        <ToolButton icon="shuffle" label="Shuffle" disabled={isShuffling || isTooLong} onClick={shuffle} />
      </div>
      {hasFailed && !isShuffling && (
        <p role="alert" className="mx-2.5 mb-2 self-end rounded-md bg-panel px-3 py-2 text-sm lg:mx-5">
          No shuffled design scanned, so yours is unchanged. Try shorter content
          or a smaller logo.
        </p>
      )}

      <div className="relative mx-4 min-h-0 flex-1 lg:mx-10">
        {isTooLong ? (
          <p role="alert" className="absolute inset-0 m-auto h-fit max-w-sm text-center text-lg font-bold">
            That’s more than a QR code can hold. Shorten the text, or lower
            “Damage it can survive” under Pattern.
          </p>
        ) : (
          <Preview
            image={image}
            design={design}
            onTurn={(yaw, pitch) => onChange({ yaw, pitch })}
          />
        )}
      </div>

      <div className="m-2.5 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 rounded-lg bg-panel p-3 lg:m-5 lg:p-4">
        {isSample ? (
          <p className="text-sm">
            <strong className="block text-base">This is a sample</strong>
            Add your own content to download it.
          </p>
        ) : (
          !isTooLong && (
            <ScanReport report={report} advice={advice} />
          )
        )}
        <ExportBar
          matrix={matrix}
          design={design}
          text={text}
          advice={advice}
          disabled={isSample || isTooLong}
        />
      </div>
    </main>
  );
}
