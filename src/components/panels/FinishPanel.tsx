import { ENABLE_3D } from "@/constants/design";
import { Effect, HeightPattern } from "@/types/design";
import Choice, { ChoiceOption } from "../ui/Choice";
import ColorField from "../ui/ColorField";
import Section from "../ui/Section";
import Slider, { degrees, moduleCount } from "../ui/Slider";
import Toggle from "../ui/Toggle";
import { PanelProps } from "./types";

const HEIGHTS: ChoiceOption<HeightPattern>[] = [
  { value: "flat", label: "Even" },
  { value: "skyline", label: "Skyline" },
  { value: "wave", label: "Wave" },
  { value: "dome", label: "Dome" },
  { value: "bowl", label: "Bowl" },
];

const EFFECTS: ChoiceOption<Effect>[] = [
  { value: "none", label: "None" },
  { value: "shadow", label: "Shadow" },
  { value: "puffy", label: "Puffy" },
  { value: "chrome", label: "Chrome" },
  { value: "neon", label: "Neon" },
  { value: "liquid", label: "Liquid" },
  { value: "sketch", label: "Sketch" },
  { value: "stamp", label: "Stamp" },
  { value: "sticker", label: "Sticker" },
  { value: "glitch", label: "Glitch" },
];

function BlockSettings({ design, update }: PanelProps) {
  return (
    <>
      <p className="text-sm text-soft">Drag the preview to turn it.</p>
      <Slider
        label="Block height"
        min={0.2}
        max={5}
        step={0.1}
        format={moduleCount}
        value={design.height}
        onChange={(height) => update({ height })}
      />
      <Choice
        label="Skyline"
        columns={5}
        value={design.heightPattern}
        options={HEIGHTS}
        onChange={(heightPattern) => update({ heightPattern })}
      />
      {design.heightPattern !== "flat" && (
        <Slider
          label="Height difference"
          min={0}
          max={0.9}
          value={design.heightVariation}
          onChange={(heightVariation) => update({ heightVariation })}
        />
      )}
      <Slider
        label="Side paleness"
        min={-0.6}
        max={0.95}
        value={design.sideShade}
        onChange={(sideShade) => update({ sideShade })}
      />
      <Slider
        label="Turn"
        min={-180}
        max={180}
        step={1}
        format={degrees}
        value={design.yaw}
        onChange={(yaw) => update({ yaw })}
      />
      <Slider
        label="Tilt"
        min={25}
        max={90}
        step={1}
        format={degrees}
        value={design.pitch}
        onChange={(pitch) => update({ pitch })}
      />
      <Toggle
        label="Toy-brick studs"
        checked={design.studs}
        onChange={(studs) => update({ studs })}
      />
      <Toggle
        label="Cast shadows"
        checked={design.castShadow}
        onChange={(castShadow) => update({ castShadow })}
      />
      <Toggle
        label="Stand it on a slab"
        checked={design.slab}
        onChange={(slab) => update({ slab })}
      />
      {design.slab && (
        <ColorField
          label="Colour around the slab"
          value={design.floor}
          onChange={(floor) => update({ floor })}
        />
      )}
    </>
  );
}

export default function FinishPanel({ design, update }: PanelProps) {
  return (
    <>
      {ENABLE_3D && (
        <Section title="3D blocks" hint="Raise every module into a solid you can turn.">
          <Toggle
            label="Build in 3D"
            checked={design.extrude}
            onChange={(extrude) => update({ extrude })}
          />
          {design.extrude && <BlockSettings design={design} update={update} />}
        </Section>
      )}
      <Section title="Finish">
        <Choice
          label="Effect"
          columns={5}
          value={design.effect}
          options={EFFECTS}
          onChange={(effect) => update({ effect })}
        />
        {design.effect !== "none" && (
          <Slider
            label="Strength"
            min={0.1}
            max={1}
            value={design.effectStrength}
            onChange={(effectStrength) => update({ effectStrength })}
          />
        )}
      </Section>
    </>
  );
}
