import {
  ErrorCorrection,
  EyeFrame,
  EyePupil,
  ModuleShape,
  Silhouette,
} from "@/types/design";
import { isJoined } from "@/utils/render/shapes";
import Choice, { ChoiceOption } from "../ui/Choice";
import Section from "../ui/Section";
import { FrameIcon, ModuleIcon, PupilIcon } from "../ui/ShapeIcon";
import Slider, { degrees, moduleCount } from "../ui/Slider";
import { PanelProps } from "./types";

const MODULES: ChoiceOption<ModuleShape>[] = (
  [
    ["square", "Square"], ["rounded", "Rounded"], ["dot", "Dot"],
    ["fluid", "Fluid"], ["bricks", "Bricks"], ["rows", "Rows"],
    ["columns", "Columns"], ["circuit", "Circuit"], ["leaf", "Leaf"],
    ["hexagon", "Hexagon"], ["diamond", "Diamond"], ["plus", "Plus"],
    ["star", "Star"], ["sparkle", "Sparkle"], ["heart", "Heart"],
  ] as [ModuleShape, string][]
).map(([value, label]) => ({ value, label, icon: <ModuleIcon shape={value} /> }));

const FRAMES: ChoiceOption<EyeFrame>[] = (
  [
    ["square", "Square"], ["rounded", "Rounded"], ["circle", "Circle"],
    ["drop", "Drop"], ["octagon", "Octagon"], ["scallop", "Scallop"],
    ["modules", "Same as pattern"],
  ] as [EyeFrame, string][]
).map(([value, label]) => ({ value, label, icon: <FrameIcon shape={value} /> }));

const PUPILS: ChoiceOption<EyePupil>[] = (
  [
    ["square", "Square"], ["rounded", "Rounded"], ["circle", "Circle"],
    ["diamond", "Diamond"], ["hexagon", "Hexagon"], ["star", "Star"],
    ["heart", "Heart"], ["flower", "Flower"],
  ] as [EyePupil, string][]
).map(([value, label]) => ({ value, label, icon: <PupilIcon shape={value} /> }));

const SILHOUETTES: ChoiceOption<Silhouette>[] = [
  { value: "square", label: "Square" },
  { value: "circle", label: "Circle" },
];

const LEVELS: ChoiceOption<ErrorCorrection>[] = [
  { value: "L", label: "7%" },
  { value: "M", label: "15%" },
  { value: "Q", label: "25%" },
  { value: "H", label: "30%" },
];

export default function PatternPanel({ design, update }: PanelProps) {
  const isHalftone = design.pictureMode === "halftone" && !!design.picture;
  const canTransform = isHalftone || !isJoined(design.moduleShape);
  return (
    <>
      <Section title="Modules">
        <Choice
          label="Shape"
          columns={5}
          hideLabels
          value={design.moduleShape}
          options={MODULES}
          onChange={(moduleShape) => update({ moduleShape })}
        />
        {canTransform ? (
          <>
            <Slider
              label="Size"
              min={0.5}
              max={1.2}
              value={design.moduleSize}
              onChange={(moduleSize) => update({ moduleSize })}
            />
            {design.moduleShape !== "bricks" && (
              <>
                <Slider
                  label="Size variation"
                  min={0}
                  max={1}
                  value={design.sizeVariation}
                  onChange={(sizeVariation) => update({ sizeVariation })}
                />
                <Slider
                  label="Rotation"
                  min={0}
                  max={90}
                  step={1}
                  format={degrees}
                  value={design.rotation}
                  onChange={(rotation) => update({ rotation })}
                />
              </>
            )}
          </>
        ) : (
          <p className="text-sm text-soft">
            This shape joins up with its neighbours, so it has no size or
            rotation.
          </p>
        )}
      </Section>
      <Section title="Eyes" hint="The three big corners scanners look for first.">
        <Choice
          label="Frame"
          columns={7}
          hideLabels
          value={design.eyeFrame}
          options={FRAMES}
          onChange={(eyeFrame) => update({ eyeFrame })}
        />
        <Choice
          label="Centre"
          columns={8}
          hideLabels
          value={design.eyePupil}
          options={PUPILS}
          onChange={(eyePupil) => update({ eyePupil })}
        />
      </Section>
      <Section title="Layout">
        <Choice
          label="Outline"
          columns={2}
          value={design.silhouette}
          options={SILHOUETTES}
          onChange={(silhouette) => update({ silhouette })}
        />
        <Slider
          label="Quiet zone"
          min={0}
          max={8}
          step={0.5}
          format={moduleCount}
          value={design.margin}
          onChange={(margin) => update({ margin })}
        />
        <Choice
          label="Damage it can survive"
          columns={4}
          value={design.ecLevel}
          options={LEVELS}
          onChange={(ecLevel) => update({ ecLevel })}
        />
        <p className="text-sm text-soft">
          More repair data survives logos and scuffs, but adds modules.
        </p>
      </Section>
    </>
  );
}
