import { Design } from "@/types/design";
import { ENABLE_3D } from "./design";

export type SceneName = "sunset" | "cat" | "planet";

export interface Look {
  name: string;
  /** Sample picture used until someone adds their own. */
  scene?: SceneName;
  design: Partial<Design>;
}

const ALL_LOOKS: Look[] = [
  {
    name: "City blocks",
    design: {
      ink: "#5b2be0", ink2: "#e0316f", inkMode: "linear", paper: "#ffeaf4",
      extrude: true, height: 2.2, heightPattern: "skyline", heightVariation: 0.3,
      pitch: 58, yaw: 32, sideShade: 0.8, floor: "#ffc4de", margin: 2,
    },
  },
  {
    name: "Toy bricks",
    design: {
      moduleShape: "bricks", inkMode: "palette",
      palette: ["#c4161c", "#0055bf", "#00702f", "#7a3aa8"],
      eyeMatchesInk: false, eyeColor: "#c4161c", pupilColor: "#0055bf",
      paper: "#ffe88a", floor: "#ffd000", extrude: true, height: 0.8,
      studs: true, pitch: 60, yaw: 26, sideShade: 0.25, margin: 2, cornerRadius: 0.02,
    },
  },
  {
    name: "Balloon",
    design: {
      moduleShape: "fluid", eyeFrame: "rounded", eyePupil: "rounded",
      ink: "#e0246c", paper: "#ffe4ef", effect: "puffy", effectStrength: 0.7,
      cornerRadius: 0.12,
    },
  },
  {
    name: "Liquid chrome",
    design: {
      moduleShape: "fluid", eyeFrame: "circle", eyePupil: "circle",
      ink: "#1b2136", paper: "#dfe6f2", paper2: "#f7f9fd", paperMode: "gradient",
      effect: "chrome", effectStrength: 1,
    },
  },
  {
    name: "Neon sign",
    design: {
      moduleShape: "rows", eyeFrame: "rounded", eyePupil: "circle",
      inkMode: "linear", ink: "#ff5fd2", ink2: "#4de8ff", paper: "#140a33",
      effect: "neon", effectStrength: 0.45,
    },
  },
  {
    name: "Halftone cat",
    scene: "cat",
    design: {
      pictureMode: "halftone", ink: "#1d1147", paper: "#ffffff",
      pictureContrast: 1.25, pictureBrightness: 0.08, ecLevel: "H",
    },
  },
  {
    name: "Postcard",
    scene: "sunset",
    design: {
      pictureMode: "backdrop", pictureTint: true, moduleShape: "dot",
      moduleSize: 0.72, eyeFrame: "circle", eyePupil: "circle",
      ink: "#1a1150", paper: "#fff7e6", pictureWash: 0, ecLevel: "H",
      eyeMatchesInk: false, eyeColor: "#1a1150", pupilColor: "#c8398a",
    },
  },
  {
    name: "Garden",
    design: {
      moduleShape: "leaf", eyeFrame: "drop", eyePupil: "flower",
      inkMode: "palette", palette: ["#0c5a37", "#1d7a3d", "#3f6b12"],
      eyeMatchesInk: false, eyeColor: "#0c5a37", pupilColor: "#c22f6a",
      paper: "#eaf7dc", cornerRadius: 0.14,
    },
  },
  {
    name: "Round badge",
    design: {
      silhouette: "circle", moduleShape: "dot", moduleSize: 0.88,
      eyeFrame: "circle", eyePupil: "circle", ink: "#0a3fb8", ink2: "#0f8a8a",
      inkMode: "radial", paper: "#ffffff", margin: 1.5, frameStyle: "ring",
      frameColor: "#0a3fb8", frameText: "Scan me",
    },
  },
  {
    name: "Circuit",
    design: {
      moduleShape: "circuit", eyeFrame: "octagon", eyePupil: "hexagon",
      ink: "#c9ff9a", paper: "#0a4a33", eyeMatchesInk: false,
      eyeColor: "#ffe08a", pupilColor: "#ffe08a", cornerRadius: 0.03,
    },
  },
  {
    name: "Mosaic",
    design: {
      moduleShape: "bricks", moduleSize: 0.9, inkMode: "palette",
      palette: ["#1d2f9e", "#b3201f", "#14142b", "#8a5a00"],
      eyeMatchesInk: false, eyeColor: "#1d2f9e", pupilColor: "#b3201f",
      paper: "#fffdf4", cornerRadius: 0,
    },
  },
  {
    name: "Sweetheart",
    design: {
      moduleShape: "heart", moduleSize: 1, eyeFrame: "scallop", eyePupil: "heart",
      ink: "#b3123f", paper: "#ffe9e4", effect: "sticker", effectStrength: 0.2,
      cornerRadius: 0.12,
    },
  },
  {
    name: "Planet",
    scene: "planet",
    design: {
      pictureMode: "mosaic", pictureZoom: 1, moduleShape: "rounded",
      moduleSize: 0.96, eyeFrame: "rounded", eyePupil: "circle",
      ink: "#a9c8ff", paper: "#0c1038", ecLevel: "M", pictureContrast: 1.4,
      eyeMatchesInk: false, eyeColor: "#9fe8ff", pupilColor: "#ffb27a",
    },
  },
  {
    name: "Rubber stamp",
    design: {
      ink: "#a8201a", paper: "#fbf3e4", effect: "stamp", effectStrength: 0.25,
      eyeFrame: "rounded", moduleShape: "rounded", frameStyle: "polaroid",
      frameColor: "#fbf3e4", frameTextColor: "#a8201a", frameFont: "mono",
      frameText: "SCAN ON ARRIVAL", cornerRadius: 0,
    },
  },
  {
    name: "Marker doodle",
    design: {
      moduleShape: "columns", eyeFrame: "circle", eyePupil: "star",
      ink: "#0b3a8f", paper: "#fff3a3", effect: "sketch", effectStrength: 0.5,
      cornerRadius: 0.02,
    },
  },
  {
    name: "Candy dome",
    design: {
      moduleShape: "dot", moduleSize: 0.96, inkMode: "radial", ink: "#d3207a",
      ink2: "#6a2be0", eyeFrame: "circle", eyePupil: "circle", paper: "#e8fbff",
      floor: "#9fe6f2", extrude: true, height: 2.2, heightPattern: "dome",
      heightVariation: 0.25, pitch: 63, yaw: -24, silhouette: "circle", margin: 1.5,
    },
  },
  {
    name: "Glitch",
    design: {
      ink: "#0d0d1a", paper: "#f3f1ff", effect: "glitch", effectStrength: 0.6,
      eyeFrame: "square", cornerRadius: 0,
    },
  },
  {
    name: "Confetti",
    design: {
      moduleShape: "star", moduleSize: 1.15, sizeVariation: 0.15, rotation: 10,
      inkMode: "palette", palette: ["#d4145a", "#5b2be0", "#00707a", "#b34700"],
      eyeFrame: "rounded", eyePupil: "star", eyeMatchesInk: false,
      eyeColor: "#5b2be0", pupilColor: "#d4145a", frameStyle: "bubble",
      frameColor: "#5b2be0", frameText: "You’re invited", frameFont: "rounded",
    },
  },
  {
    name: "Plain",
    design: { ink: "#000000", eyeColor: "#000000", pupilColor: "#000000", margin: 4, cornerRadius: 0 },
  },
];

export const LOOKS = ALL_LOOKS.filter(
  (look) => ENABLE_3D || !look.design.extrude
);
