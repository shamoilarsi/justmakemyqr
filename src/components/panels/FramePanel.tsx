import { FrameFont, FrameStyle } from "@/types/design";
import Choice, { ChoiceOption } from "../ui/Choice";
import ColorField from "../ui/ColorField";
import Section from "../ui/Section";
import TextField from "../ui/TextField";
import { PanelProps } from "./types";

const STYLES: ChoiceOption<FrameStyle>[] = [
  { value: "none", label: "None" },
  { value: "label", label: "Label" },
  { value: "bubble", label: "Bubble" },
  { value: "polaroid", label: "Polaroid" },
  { value: "ring", label: "Ring" },
];

const FONTS: ChoiceOption<FrameFont>[] = [
  { value: "sans", label: "Sans" },
  { value: "rounded", label: "Rounded" },
  { value: "serif", label: "Serif" },
  { value: "mono", label: "Mono" },
  { value: "poster", label: "Poster" },
];

export default function FramePanel({ design, update }: PanelProps) {
  return (
    <Section title="Frame" hint="A caption tells people what the code is for.">
      <Choice
        label="Style"
        columns={5}
        value={design.frameStyle}
        options={STYLES}
        onChange={(frameStyle) => update({ frameStyle })}
      />
      {design.frameStyle !== "none" && (
        <>
          <TextField
            label="Caption"
            value={design.frameText}
            onChange={(frameText) => update({ frameText })}
          />
          <Choice
            label="Lettering"
            columns={5}
            value={design.frameFont}
            options={FONTS}
            onChange={(frameFont) => update({ frameFont })}
          />
          <div className="grid grid-cols-2 gap-3">
            <ColorField
              label="Frame"
              value={design.frameColor}
              onChange={(frameColor) => update({ frameColor })}
            />
            <ColorField
              label="Text"
              value={design.frameTextColor}
              onChange={(frameTextColor) => update({ frameTextColor })}
            />
          </div>
        </>
      )}
    </Section>
  );
}
