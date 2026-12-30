import { useEffect, useState } from "react";
import { DEFAULT_DESIGN } from "@/constants/design";
import { Look, LOOKS } from "@/constants/looks";
import { loadScene } from "@/utils/images";
import { createMatrix } from "@/utils/matrix";
import { renderSvg } from "@/utils/render";
import { applyLook } from "@/utils/restyle";

const THUMBNAIL_TEXT = "makemyqr";
/** Longer, because pictures need more modules to be recognisable. */
const PICTURE_TEXT = "https://example.com/gallery/picture";
const THUMBNAIL_WIDTH = 240;

async function drawThumbnail(look: Look): Promise<string> {
  const sample = look.scene ? await loadScene(look.scene) : null;
  const design = applyLook(DEFAULT_DESIGN, look, sample);
  const matrix = look.scene
    ? createMatrix(PICTURE_TEXT, "H")
    : createMatrix(THUMBNAIL_TEXT, "M");
  const svg = renderSvg(matrix, design, THUMBNAIL_WIDTH);
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export default function LookGallery({
  onPick,
}: {
  onPick: (look: Look) => void;
}) {
  const [thumbnails, setThumbnails] = useState<Record<string, string>>({});

  useEffect(() => {
    for (const look of LOOKS) {
      drawThumbnail(look)
        .then((src) => setThumbnails((all) => ({ ...all, [look.name]: src })))
        .catch((error) => console.error(`No thumbnail for ${look.name}`, error));
    }
  }, []);

  return (
    <ul className="grid grid-cols-3 gap-x-3 gap-y-4">
      {LOOKS.map((look) => (
        <li key={look.name}>
          <button
            type="button"
            onClick={() => onPick(look)}
            className="group w-full text-left text-sm font-medium"
          >
            <span className="mb-1.5 flex aspect-square items-center justify-center bg-mist p-2 transition-colors group-hover:bg-line">
              {thumbnails[look.name] && (
                // eslint-disable-next-line @next/next/no-img-element -- generated on the client
                <img
                  src={thumbnails[look.name]}
                  alt=""
                  className="size-full object-contain"
                />
              )}
            </span>
            {look.name}
          </button>
        </li>
      ))}
    </ul>
  );
}
