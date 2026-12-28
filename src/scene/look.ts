import { getGlaze } from '@/data/glazes';
import { VASES } from '@/data/vases';
import type { Rgb } from '@/types/geometry';
import type { Glaze, GlazeLayers, Vase } from '@/types/shop';
import { hexToRgb, mixRgb } from '@/utils/color';
import { clamp, lerp, modulo, ramp } from '@/utils/math';
import { FULL_GLAZE_LEVEL } from './vase/createVaseMesh';

const FIELDS = VASES.map((vase) => hexToRgb(vase.field));
const SWATCHES = VASES.map((vase) => hexToRgb(vase.swatch));
const NIGHT = hexToRgb('#210b07');

const BARE_CLAY_LEVEL = -0.25;
export const CRACKLE_AMOUNT = 0.42;

interface LookInput {
  progress: number;
  carousel: number;
  vase: Vase;
  firedTemperature: number | null;
  glow: number;
}

export interface SceneLook {
  shelfField: Rgb;
  /** Колір, що стікає екраном і лишається тлом біля печі */
  glazeField: Rgb;
  kilnField: Rgb;
  finalField: Rgb;
  glaze: GlazeLayers;
  glazeLevel: number;
  crackleAmount: number;
  heat: number;
  spread: number;
  shadowStrength: number;
}

const mixAlongShelf = (colors: Rgb[], position: number) => {
  const index = Math.floor(position);
  return mixRgb(
    colors[modulo(index, colors.length)],
    colors[modulo(index + 1, colors.length)],
    position - index,
  );
};

const mixLayers = (from: GlazeLayers, to: GlazeLayers, amount: number): GlazeLayers => ({
  thin: mixRgb(from.thin, to.thin, amount),
  thick: mixRgb(from.thick, to.thick, amount),
});

const getFiredLook = (progress: number, glaze: Glaze, vase: Vase, glow: number) => ({
  glazeField: glaze.color,
  kilnField: glaze.color,
  glaze: mixLayers(vase.glaze, glaze.layers, ramp(progress, 0.45, 0.9)),
  glazeLevel: FULL_GLAZE_LEVEL,
  crackleAmount: CRACKLE_AMOUNT * (1 - ramp(progress, 0.4, 0.9) * clamp(glow * 2.6)),
  heat: glow * ramp(progress, 0.6, 0.9),
});

const getUnfiredLook = (progress: number, carousel: number, vase: Vase, glow: number) => {
  // Якщо кнопку не тримали, ваза розжариться сама, поки сторінку гортають
  const scrollHeat = ramp(progress, 1.34, 1.52) * (1 - ramp(progress, 1.76, 1.98));
  const heat = Math.max(scrollHeat, glow * (1 - ramp(progress, 1.6, 1.8)));
  const glazeField = mixAlongShelf(SWATCHES, carousel);
  const draining = lerp(FULL_GLAZE_LEVEL, BARE_CLAY_LEVEL, ramp(progress, 0.44, 0.9));

  return {
    glazeField,
    kilnField: mixRgb(glazeField, NIGHT, clamp(heat * 1.5)),
    glaze: vase.glaze,
    glazeLevel: progress > 1.5 ? FULL_GLAZE_LEVEL : draining,
    crackleAmount:
      CRACKLE_AMOUNT * (1 - ramp(progress, 0.4, 0.8) * (1 - ramp(progress, 1.92, 2.2))),
    heat,
  };
};

/** Уся картинка — функція від прогресу сторінки й того, що зробив відвідувач */
export const getSceneLook = (input: LookInput): SceneLook => {
  const { progress, carousel, vase, firedTemperature, glow } = input;
  const glaze = getGlaze(firedTemperature ?? vase.defaultTemperature);

  return {
    ...(firedTemperature === null
      ? getUnfiredLook(progress, carousel, vase, glow)
      : getFiredLook(progress, glaze, vase, glow)),
    shelfField: mixAlongShelf(FIELDS, carousel),
    finalField: glaze.field,
    spread: ramp(progress, 3.02, 3.34) * (1 - ramp(progress, 3.52, 3.74)),
    shadowStrength: Math.max(0, 1 - ramp(progress, 2.9, 3.05) + ramp(progress, 3.62, 3.8)),
  };
};
