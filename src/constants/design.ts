import { Design } from "@/types/design";

/** Switches 3D blocks on or off everywhere: controls, looks and shuffle. */
export const ENABLE_3D: boolean = false;

export const DEFAULT_DESIGN: Design = {
  ecLevel: "Q",
  margin: 3,
  seed: 1,

  silhouette: "square",
  moduleShape: "square",
  moduleSize: 1,
  sizeVariation: 0,
  rotation: 0,

  eyeFrame: "square",
  eyePupil: "square",
  eyeMatchesInk: true,
  eyeColor: "#17153b",
  pupilColor: "#17153b",

  inkMode: "solid",
  ink: "#17153b",
  ink2: "#5b2be0",
  inkAngle: 45,
  palette: ["#17153b", "#5b2be0", "#c2185b"],

  paperMode: "solid",
  paper: "#ffffff",
  paper2: "#dfe3ff",
  cornerRadius: 0.06,

  picture: null,
  pictureMode: "off",
  pictureTint: false,
  pictureWash: 0.1,
  pictureZoom: 1,
  pictureX: 0.5,
  pictureY: 0.5,
  pictureContrast: 1.1,
  pictureBrightness: 0,

  logo: null,
  logoSize: 0.2,
  logoPlate: "rounded",
  logoPadding: 0.7,

  extrude: false,
  pitch: 52,
  yaw: 32,
  height: 1.8,
  heightPattern: "flat",
  heightVariation: 0.4,
  sideShade: 0.75,
  castShadow: true,
  studs: false,
  slab: true,
  floor: "#dfe3ff",

  effect: "none",
  effectStrength: 0.6,

  frameStyle: "none",
  frameText: "Scan me",
  frameColor: "#17153b",
  frameTextColor: "#ffffff",
  frameFont: "sans",
};
