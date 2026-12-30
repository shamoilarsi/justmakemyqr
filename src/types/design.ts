export type ErrorCorrection = "L" | "M" | "Q" | "H";

export type ModuleShape =
  | "square"
  | "rounded"
  | "dot"
  | "diamond"
  | "star"
  | "sparkle"
  | "heart"
  | "hexagon"
  | "plus"
  | "leaf"
  | "fluid"
  | "rows"
  | "columns"
  | "circuit"
  | "bricks";

export type EyeFrame =
  | "square"
  | "rounded"
  | "circle"
  | "drop"
  | "octagon"
  | "scallop"
  | "modules";

export type EyePupil =
  | "square"
  | "rounded"
  | "circle"
  | "diamond"
  | "star"
  | "heart"
  | "flower"
  | "hexagon";

export type Effect =
  | "none"
  | "shadow"
  | "puffy"
  | "chrome"
  | "neon"
  | "liquid"
  | "sketch"
  | "stamp"
  | "sticker"
  | "glitch";

export type InkMode = "solid" | "linear" | "radial" | "palette";
export type PaperMode = "solid" | "gradient" | "transparent";
export type PictureMode = "off" | "backdrop" | "halftone" | "mosaic";
export type HeightPattern = "flat" | "skyline" | "wave" | "dome" | "bowl";
export type Silhouette = "square" | "circle";
export type LogoPlate = "none" | "square" | "rounded" | "circle";
export type FrameStyle = "none" | "label" | "bubble" | "polaroid" | "ring";
export type FrameFont = "sans" | "serif" | "mono" | "rounded" | "poster";

/** Tiny RGBA copy of a picture, so modules can be coloured without a canvas. */
export interface PixelMap {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}

export interface Picture {
  href: string;
  width: number;
  height: number;
  pixels: PixelMap;
  /** Bundled artwork, which a look may swap for its own. */
  isSample?: boolean;
}

export interface Design {
  ecLevel: ErrorCorrection;
  margin: number;
  seed: number;

  silhouette: Silhouette;
  moduleShape: ModuleShape;
  moduleSize: number;
  sizeVariation: number;
  rotation: number;

  eyeFrame: EyeFrame;
  eyePupil: EyePupil;
  eyeMatchesInk: boolean;
  eyeColor: string;
  pupilColor: string;

  inkMode: InkMode;
  ink: string;
  ink2: string;
  inkAngle: number;
  palette: string[];

  paperMode: PaperMode;
  paper: string;
  paper2: string;
  cornerRadius: number;

  picture: Picture | null;
  pictureMode: PictureMode;
  pictureTint: boolean;
  pictureWash: number;
  pictureZoom: number;
  pictureX: number;
  pictureY: number;
  pictureContrast: number;
  pictureBrightness: number;

  logo: Picture | null;
  logoSize: number;
  logoPlate: LogoPlate;
  logoPadding: number;

  extrude: boolean;
  pitch: number;
  yaw: number;
  height: number;
  heightPattern: HeightPattern;
  heightVariation: number;
  sideShade: number;
  castShadow: boolean;
  studs: boolean;
  slab: boolean;
  floor: string;

  effect: Effect;
  effectStrength: number;

  frameStyle: FrameStyle;
  frameText: string;
  frameColor: string;
  frameTextColor: string;
  frameFont: FrameFont;
}
