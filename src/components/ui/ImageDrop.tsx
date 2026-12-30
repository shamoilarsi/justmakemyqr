import { useState } from "react";
import { Picture } from "@/types/design";
import { pictureFromFile } from "@/utils/images";

interface ImageDropProps {
  label: string;
  picture: Picture | null;
  onPick: (picture: Picture) => void;
  onRemove: () => void;
}

export default function ImageDrop({
  label,
  picture,
  onPick,
  onRemove,
}: ImageDropProps) {
  const [error, setError] = useState("");

  const load = async (file: File | undefined) => {
    if (!file) return;
    try {
      onPick(await pictureFromFile(file));
      setError("");
    } catch {
      setError("That file couldn’t be opened. Use a PNG, JPG, WebP or SVG image.");
    }
  };

  return (
    <div>
      <div className="flex gap-2">
        <label
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            load(event.dataTransfer.files[0]);
          }}
          className="relative flex min-h-16 flex-1 items-center gap-3 rounded-md border-2 border-dashed border-line p-2 text-sm font-medium transition-colors hover:border-ink has-focus-visible:border-ink"
        >
          {picture && (
            // eslint-disable-next-line @next/next/no-img-element -- a local data URL
            <img src={picture.href} alt="" className="size-12 bg-mist object-contain" />
          )}
          <span className="px-1">{picture ? "Replace image" : label}</span>
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(event) => {
              load(event.target.files?.[0]);
              // Lets the same file be chosen again after it is removed.
              event.target.value = "";
            }}
          />
        </label>
        {picture && (
          <button
            type="button"
            onClick={onRemove}
            className="rounded-md bg-mist px-3 text-sm font-medium hover:bg-line"
          >
            Remove
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm text-bad">
          {error}
        </p>
      )}
    </div>
  );
}
