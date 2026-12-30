import { useState } from "react";
import { SceneName } from "@/constants/looks";
import { LogoPlate, PictureMode } from "@/types/design";
import { loadScene, pictureFromEmoji } from "@/utils/images";
import Choice, { ChoiceOption } from "../ui/Choice";
import ImageDrop from "../ui/ImageDrop";
import Section from "../ui/Section";
import Slider, { moduleCount } from "../ui/Slider";
import TextField from "../ui/TextField";
import Toggle from "../ui/Toggle";
import { PanelProps } from "./types";

const MODES: ChoiceOption<PictureMode>[] = [
  { value: "backdrop", label: "Behind the code" },
  { value: "halftone", label: "Halftone" },
  { value: "mosaic", label: "Colour the modules" },
  { value: "off", label: "Hidden" },
];

const PLATES: ChoiceOption<LogoPlate>[] = [
  { value: "rounded", label: "Rounded" },
  { value: "circle", label: "Circle" },
  { value: "square", label: "Square" },
  { value: "none", label: "None" },
];

const SAMPLES: { name: SceneName; label: string }[] = [
  { name: "sunset", label: "Sunset" },
  { name: "cat", label: "Cat" },
  { name: "planet", label: "Planet" },
];

/** Halftones only read as a picture when the code has plenty of modules. */
const PICTURE_LEVEL = "H";

function PictureSettings({ design, update }: PanelProps) {
  const { pictureMode } = design;
  return (
    <>
      <Choice
        label="Use it as"
        columns={2}
        value={pictureMode}
        options={MODES}
        onChange={(mode) => update({ pictureMode: mode })}
      />
      {pictureMode === "backdrop" && (
        <Slider
          label="Fade"
          min={0}
          max={0.9}
          value={design.pictureWash}
          onChange={(pictureWash) => update({ pictureWash })}
        />
      )}
      {(pictureMode === "backdrop" || pictureMode === "halftone") && (
        <Toggle
          label="Take module colours from the picture"
          checked={design.pictureTint}
          onChange={(pictureTint) => update({ pictureTint })}
        />
      )}
      {pictureMode !== "off" && (
        <>
          <Slider
            label="Zoom"
            min={1}
            max={4}
            value={design.pictureZoom}
            onChange={(pictureZoom) => update({ pictureZoom })}
          />
          <Slider
            label="Move across"
            min={0}
            max={1}
            value={design.pictureX}
            onChange={(pictureX) => update({ pictureX })}
          />
          <Slider
            label="Move down"
            min={0}
            max={1}
            value={design.pictureY}
            onChange={(pictureY) => update({ pictureY })}
          />
          <Slider
            label="Contrast"
            min={0.4}
            max={2.5}
            value={design.pictureContrast}
            onChange={(pictureContrast) => update({ pictureContrast })}
          />
          <Slider
            label="Brightness"
            min={-0.5}
            max={0.5}
            value={design.pictureBrightness}
            onChange={(pictureBrightness) => update({ pictureBrightness })}
          />
        </>
      )}
    </>
  );
}

function LogoSection({ design, update }: PanelProps) {
  const [emoji, setEmoji] = useState("");
  return (
    <Section title="Logo" hint="Sits in the middle, on a plate that clears the modules behind it.">
      <ImageDrop
        label="Choose or drop a logo"
        picture={design.logo}
        onPick={(logo) => update({ logo })}
        onRemove={() => {
          setEmoji("");
          update({ logo: null });
        }}
      />
      <TextField
        label="Or use an emoji"
        value={emoji}
        placeholder="🌵"
        onChange={(text) => {
          setEmoji(text);
          update({ logo: text.trim() ? pictureFromEmoji(text.trim()) : null });
        }}
      />
      {design.logo && (
        <>
          <Slider
            label="Size"
            min={0.08}
            max={0.35}
            value={design.logoSize}
            onChange={(logoSize) => update({ logoSize })}
          />
          <Choice
            label="Plate"
            columns={4}
            value={design.logoPlate}
            options={PLATES}
            onChange={(logoPlate) => update({ logoPlate })}
          />
          {design.logoPlate !== "none" && (
            <Slider
              label="Plate padding"
              min={0}
              max={3}
              step={0.1}
              format={moduleCount}
              value={design.logoPadding}
              onChange={(logoPadding) => update({ logoPadding })}
            />
          )}
        </>
      )}
    </Section>
  );
}

export default function PicturePanel({ design, update }: PanelProps) {
  const mode = design.pictureMode === "off" ? "backdrop" : design.pictureMode;
  return (
    <>
      <Section
        title="Picture"
        hint="Weave a photo into the code. Images stay on your device."
      >
        <ImageDrop
          label="Choose or drop a picture"
          picture={design.picture}
          onPick={(picture) =>
            update({ picture, pictureMode: mode, ecLevel: PICTURE_LEVEL })
          }
          onRemove={() => update({ picture: null, pictureMode: "off" })}
        />
        <div className="flex items-center gap-2 text-sm">
          <span className="text-soft">Or try a sample:</span>
          {SAMPLES.map(({ name, label }) => (
            <button
              key={name}
              type="button"
              onClick={async () =>
                update({
                  picture: await loadScene(name),
                  pictureMode: mode,
                  ecLevel: PICTURE_LEVEL,
                })
              }
              className="font-medium underline decoration-line underline-offset-4 hover:decoration-ink"
            >
              {label}
            </button>
          ))}
        </div>
        {design.picture && <PictureSettings design={design} update={update} />}
      </Section>
      <LogoSection design={design} update={update} />
    </>
  );
}
