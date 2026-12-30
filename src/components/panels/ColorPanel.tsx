import { SWATCHES } from "@/constants/palettes";
import { InkMode, PaperMode } from "@/types/design";
import { swatchColors } from "@/utils/restyle";
import Choice, { ChoiceOption } from "../ui/Choice";
import ColorField from "../ui/ColorField";
import Section from "../ui/Section";
import Slider, { degrees } from "../ui/Slider";
import Toggle from "../ui/Toggle";
import { PanelProps } from "./types";

const INK_MODES: ChoiceOption<InkMode>[] = [
  { value: "solid", label: "One colour" },
  { value: "linear", label: "Gradient" },
  { value: "radial", label: "Radial" },
  { value: "palette", label: "Mixed" },
];

const PAPER_MODES: ChoiceOption<PaperMode>[] = [
  { value: "solid", label: "One colour" },
  { value: "gradient", label: "Gradient" },
  { value: "transparent", label: "None" },
];

const MIN_PALETTE = 2;
const MAX_PALETTE = 6;

function PaletteEditor({ design, update }: PanelProps) {
  const { palette } = design;
  const set = (next: string[]) => update({ palette: next });
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        {palette.map((color, i) => (
          <ColorField
            key={i}
            label={`Colour ${i + 1}`}
            value={color}
            onChange={(next) =>
              set(palette.map((old, k) => (k === i ? next : old)))
            }
          />
        ))}
      </div>
      <div className="flex gap-2 text-sm font-medium">
        <button
          type="button"
          disabled={palette.length >= MAX_PALETTE}
          onClick={() => set([...palette, design.ink])}
          className="rounded-md bg-mist px-3 py-2 hover:bg-line disabled:opacity-40"
        >
          Add colour
        </button>
        <button
          type="button"
          disabled={palette.length <= MIN_PALETTE}
          onClick={() => set(palette.slice(0, -1))}
          className="rounded-md bg-mist px-3 py-2 hover:bg-line disabled:opacity-40"
        >
          Remove last
        </button>
      </div>
    </div>
  );
}

export default function ColorPanel({ design, update }: PanelProps) {
  const isGradient = design.inkMode === "linear" || design.inkMode === "radial";
  return (
    <>
      <Section title="Colour sets">
        <div className="grid grid-cols-4 gap-2">
          {SWATCHES.map((swatch) => (
            <button
              key={swatch.name}
              type="button"
              onClick={() => update(swatchColors(swatch))}
              className="text-left text-sm font-medium"
            >
              <span
                className="mb-1 flex h-11 items-center gap-1 border border-line px-2"
                style={{ background: swatch.paper }}
              >
                {[swatch.ink, swatch.ink2, swatch.accent].map((color, i) => (
                  <span key={i} className="size-4" style={{ background: color }} />
                ))}
              </span>
              {swatch.name}
            </button>
          ))}
        </div>
      </Section>
      <Section title="Pattern">
        <Choice
          label="Fill"
          columns={4}
          value={design.inkMode}
          options={INK_MODES}
          onChange={(inkMode) => update({ inkMode })}
        />
        {design.inkMode === "palette" ? (
          <PaletteEditor design={design} update={update} />
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <ColorField
              label={isGradient ? "From" : "Colour"}
              value={design.ink}
              onChange={(ink) => update({ ink })}
            />
            {isGradient && (
              <ColorField
                label="To"
                value={design.ink2}
                onChange={(ink2) => update({ ink2 })}
              />
            )}
          </div>
        )}
        {design.inkMode === "linear" && (
          <Slider
            label="Angle"
            min={0}
            max={360}
            step={5}
            format={degrees}
            value={design.inkAngle}
            onChange={(inkAngle) => update({ inkAngle })}
          />
        )}
      </Section>
      <Section title="Eyes">
        <Toggle
          label="Same as the pattern"
          checked={design.eyeMatchesInk}
          onChange={(eyeMatchesInk) => update({ eyeMatchesInk })}
        />
        {!design.eyeMatchesInk && (
          <div className="grid grid-cols-2 gap-3">
            <ColorField
              label="Frame"
              value={design.eyeColor}
              onChange={(eyeColor) => update({ eyeColor })}
            />
            <ColorField
              label="Centre"
              value={design.pupilColor}
              onChange={(pupilColor) => update({ pupilColor })}
            />
          </div>
        )}
      </Section>
      <Section title="Background">
        <Choice
          label="Fill"
          columns={3}
          value={design.paperMode}
          options={PAPER_MODES}
          onChange={(paperMode) => update({ paperMode })}
        />
        <div className="grid grid-cols-2 gap-3">
          <ColorField
            label={design.paperMode === "gradient" ? "Top" : "Colour"}
            value={design.paper}
            onChange={(paper) => update({ paper })}
          />
          {design.paperMode === "gradient" && (
            <ColorField
              label="Bottom"
              value={design.paper2}
              onChange={(paper2) => update({ paper2 })}
            />
          )}
        </div>
        {design.paperMode === "transparent" && (
          <p className="text-sm text-soft">
            Set this to the colour you’ll place the code on. It still tints logo
            plates and block sides.
          </p>
        )}
        {design.silhouette === "square" && (
          <Slider
            label="Corner radius"
            min={0}
            max={0.25}
            value={design.cornerRadius}
            onChange={(cornerRadius) => update({ cornerRadius })}
          />
        )}
      </Section>
    </>
  );
}
