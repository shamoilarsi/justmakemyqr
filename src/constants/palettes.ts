/** Colour sets with enough contrast to scan, used for swatches and shuffling. */
export interface Swatch {
  name: string;
  ink: string;
  ink2: string;
  accent: string;
  paper: string;
  floor: string;
}

export const SWATCHES: Swatch[] = [
  { name: "Grape", ink: "#5b2be0", ink2: "#d3207a", accent: "#d3207a", paper: "#ffffff", floor: "#d9ccff" },
  { name: "Cherry", ink: "#b3123f", ink2: "#7a1fa2", accent: "#7a1fa2", paper: "#ffe9e4", floor: "#ffb9ae" },
  { name: "Lagoon", ink: "#0a3fb8", ink2: "#00707a", accent: "#00707a", paper: "#e8fbff", floor: "#9fe6f2" },
  { name: "Fern", ink: "#0c5a37", ink2: "#3f6b12", accent: "#b3123f", paper: "#eaf7dc", floor: "#bfe39b" },
  { name: "Mango", ink: "#a33100", ink2: "#a8154f", accent: "#5b2be0", paper: "#fff3a3", floor: "#ffd000" },
  { name: "Inkwell", ink: "#17153b", ink2: "#3a36a8", accent: "#c8398a", paper: "#ffffff", floor: "#dfe3ff" },
  { name: "Midnight", ink: "#ffe08a", ink2: "#ff9fd0", accent: "#8fe9ff", paper: "#1a1150", floor: "#4b3fb0" },
  { name: "Arcade", ink: "#7dffd0", ink2: "#8fd0ff", accent: "#ff9fe0", paper: "#0b2545", floor: "#1f5f8b" },
];
