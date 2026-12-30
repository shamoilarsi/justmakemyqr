import { useEffect, useRef } from "react";
import { Design } from "@/types/design";

const DEGREES_PER_PIXEL = 0.4;
const MIN_PITCH = 25;
const MAX_PITCH = 90;

interface PreviewProps {
  image: HTMLImageElement | null;
  design: Design;
  onTurn: (yaw: number, pitch: number) => void;
}

/** Shows the drawing, and turns 3D designs as they are dragged. */
export default function Preview({ image, design, onTurn }: PreviewProps) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const target = canvas.current;
    if (!target || !image) return;
    // Setting the size also clears the previous drawing.
    target.width = image.naturalWidth;
    target.height = image.naturalHeight;
    target.getContext("2d")?.drawImage(image, 0, 0);
  }, [image]);

  const drag = (event: React.PointerEvent) => {
    if (!design.extrude || !event.buttons) return;
    const yaw = design.yaw - event.movementX * DEGREES_PER_PIXEL;
    const pitch = design.pitch + event.movementY * DEGREES_PER_PIXEL;
    onTurn(
      Math.round(((yaw + 540) % 360) - 180),
      Math.round(Math.min(MAX_PITCH, Math.max(MIN_PITCH, pitch)))
    );
  };

  return (
    <canvas
      ref={canvas}
      role="img"
      aria-label="Preview of your QR code"
      onPointerDown={(event) =>
        event.currentTarget.setPointerCapture(event.pointerId)
      }
      onPointerMove={drag}
      className={`absolute inset-0 size-full object-contain ${
        design.extrude ? "cursor-grab touch-none active:cursor-grabbing" : ""
      }`}
    />
  );
}
