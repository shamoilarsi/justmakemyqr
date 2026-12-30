import { Design, Effect } from "@/types/design";
import { mix, WHITE } from "../color";

export const EFFECT_ID = "effect";

/**
 * Filter bodies, in module units so they look the same at any export size.
 * Each reads the artwork from SourceGraphic. `s` is the strength, 0 to 1.
 */
const FILTERS: Record<
  Exclude<Effect, "none">,
  (s: number, design: Design) => string
> = {
  shadow: (s) => `
    <feDropShadow dx="${0.25 * s}" dy="${0.7 * s}" stdDeviation="${0.15 + 0.45 * s}" flood-color="#000" flood-opacity=".38"/>`,

  puffy: (s) => `
    <feGaussianBlur in="SourceAlpha" stdDeviation="${0.09 + 0.1 * s}" result="soft"/>
    <feOffset in="soft" dx="${-0.14 * s}" dy="${-0.18 * s}" result="lit"/>
    <feComposite in="SourceAlpha" in2="lit" operator="out" result="shadeArea"/>
    <feFlood flood-color="#000" flood-opacity=".38"/>
    <feComposite in2="shadeArea" operator="in" result="shade"/>
    <feOffset in="soft" dx="${0.13 * s}" dy="${0.16 * s}" result="unlit"/>
    <feComposite in="SourceAlpha" in2="unlit" operator="out" result="shineArea"/>
    <feGaussianBlur in="shineArea" stdDeviation=".035" result="shineSoft"/>
    <feOffset in="shineSoft" dx=".07" dy=".08" result="shineIn"/>
    <feFlood flood-color="#fff" flood-opacity="${0.45 + 0.3 * s}"/>
    <feComposite in2="shineIn" operator="in" result="shineRaw"/>
    <feComposite in="shineRaw" in2="SourceAlpha" operator="in" result="shine"/>
    <feGaussianBlur in="SourceAlpha" stdDeviation=".16" result="dropSoft"/>
    <feOffset in="dropSoft" dx=".1" dy="${0.28 * s}" result="dropAt"/>
    <feFlood flood-color="#000" flood-opacity=".25"/>
    <feComposite in2="dropAt" operator="in" result="drop"/>
    <feMerge><feMergeNode in="drop"/><feMergeNode in="SourceGraphic"/><feMergeNode in="shade"/><feMergeNode in="shine"/></feMerge>`,

  chrome: (s) => `
    <feGaussianBlur in="SourceAlpha" stdDeviation=".2" result="height"/>
    <feColorMatrix in="height" values="0 0 0 1 0  0 0 0 1 0  0 0 0 1 0  0 0 0 0 1" result="relief"/>
    <feComponentTransfer in="relief" result="bands">
      <feFuncR type="table" tableValues="0 0 0 0 0 0 .1 ${0.95 * s} .1 0 ${0.2 * s}"/>
      <feFuncG type="table" tableValues="0 0 0 0 0 0 .1 ${0.98 * s} .12 0 ${0.23 * s}"/>
      <feFuncB type="table" tableValues="0 0 0 0 0 0 .14 ${s} .18 .04 ${0.32 * s}"/>
    </feComponentTransfer>
    <feBlend in="bands" in2="SourceGraphic" mode="screen" result="metal"/>
    <feComposite in="metal" in2="SourceAlpha" operator="in"/>`,

  neon: (s) => `
    <feGaussianBlur in="SourceGraphic" stdDeviation="${0.9 * s + 0.1}" result="wide"/>
    <feGaussianBlur in="SourceGraphic" stdDeviation="${0.3 * s + 0.05}" result="tight"/>
    <feColorMatrix in="wide" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 .3 0" result="haze"/>
    <feMorphology in="SourceAlpha" operator="erode" radius="${0.13 * s}" result="core"/>
    <feGaussianBlur in="core" stdDeviation=".06" result="coreSoft"/>
    <feFlood flood-color="#fff" flood-opacity=".75"/>
    <feComposite in2="coreSoft" operator="in" result="tube"/>
    <feMerge><feMergeNode in="haze"/><feMergeNode in="tight"/><feMergeNode in="SourceGraphic"/><feMergeNode in="tube"/></feMerge>`,

  liquid: (s) => `
    <feGaussianBlur in="SourceGraphic" stdDeviation="${0.12 + 0.2 * s}" result="blur"/>
    <feColorMatrix in="blur" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10"/>`,

  sketch: (s, design) => `
    <feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed="${design.seed % 100}" result="noise"/>
    <feDisplacementMap in="SourceGraphic" in2="noise" scale="${0.9 * s}" xChannelSelector="R" yChannelSelector="G"/>`,

  stamp: (s, design) => `
    <feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="3" seed="${design.seed % 100}" result="grain"/>
    <feDisplacementMap in="SourceGraphic" in2="grain" scale="${0.35 * s}" xChannelSelector="R" yChannelSelector="G" result="rough"/>
    <feColorMatrix in="grain" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 -9 0 0 ${7.6 - 1.5 * s}" result="holes"/>
    <feComposite in="rough" in2="holes" operator="in"/>`,

  sticker: (s, design) => `
    <feMorphology in="SourceAlpha" operator="dilate" radius="${0.15 + 0.3 * s}" result="fat"/>
    <feGaussianBlur in="fat" stdDeviation=".14" result="fatSoft"/>
    <feColorMatrix in="fatSoft" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 12 -5" result="cut"/>
    <feFlood flood-color="${mix(design.paper, WHITE, 0.6)}"/>
    <feComposite in2="cut" operator="in" result="border"/>
    <feDropShadow in="border" dx=".06" dy=".16" stdDeviation=".14" flood-color="#000" flood-opacity=".3" result="lifted"/>
    <feMerge><feMergeNode in="lifted"/><feMergeNode in="SourceGraphic"/></feMerge>`,

  glitch: (s) => `
    <feOffset in="SourceAlpha" dx="${-0.2 * s}" dy="${0.06 * s}" result="left"/>
    <feFlood flood-color="#00e5ff"/>
    <feComposite in2="left" operator="in" result="cyan"/>
    <feOffset in="SourceAlpha" dx="${0.2 * s}" dy="${-0.06 * s}" result="right"/>
    <feFlood flood-color="#ff1f6b"/>
    <feComposite in2="right" operator="in" result="red"/>
    <feMerge><feMergeNode in="cyan"/><feMergeNode in="red"/><feMergeNode in="SourceGraphic"/></feMerge>`,
};

export function effectFilter(design: Design): string {
  if (design.effect === "none") return "";
  const body = FILTERS[design.effect](design.effectStrength, design);
  return `<filter id="${EFFECT_ID}" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">${body.replace(/\n\s*/g, "")}</filter>`;
}
