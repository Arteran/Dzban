import type { Glaze, GlazeTone } from '../types/shop';
import type { Rgb } from '../types/geometry';
import { hexToRgb, isDarkField, mixRgb } from '../utils/color';
import { clamp, ease } from '../utils/math';

export const ROOM_TEMPERATURE = 20;
export const MELTING_TEMPERATURE = 600;
export const MAX_TEMPERATURE = 1200;

/** Глазурі, розкладені рівномірно від 600 до 1200 градусів */
export const GLAZE_TONES: GlazeTone[] = [
  {
    name: 'Іній',
    color: '#e6e8ea',
    layers: { thin: [0.52, 0.54, 0.55], thick: [0.8, 0.81, 0.8] },
    field: '#17654a',
    fieldText: '#ffffff',
  },
  {
    name: 'М’ята',
    color: '#8fc9b4',
    layers: { thin: [0.08, 0.24, 0.19], thick: [0.33, 0.62, 0.49] },
    field: '#a3123f',
    fieldText: '#ffffff',
  },
  {
    name: 'Кобальт',
    color: '#1b41c9',
    layers: { thin: [0.004, 0.016, 0.15], thick: [0.03, 0.125, 0.64] },
    field: '#ea4a14',
    fieldText: '#240600',
  },
  {
    name: 'Слива',
    color: '#6b1d5e',
    layers: { thin: [0.04, 0.003, 0.034], thick: [0.21, 0.022, 0.15] },
    field: '#f2b33d',
    fieldText: '#2a0a22',
  },
  {
    name: 'Мідь',
    color: '#b93512',
    layers: { thin: [0.34, 0.022, 0.006], thick: [0.72, 0.115, 0.03] },
    field: '#1b41c9',
    fieldText: '#ffffff',
  },
  {
    name: 'Мед',
    color: '#d98e1f',
    layers: { thin: [0.3, 0.09, 0.006], thick: [0.85, 0.36, 0.03] },
    field: '#0f4a52',
    fieldText: '#ffffff',
  },
  {
    name: 'Сажа',
    color: '#17181c',
    layers: { thin: [0.01, 0.011, 0.014], thick: [0.05, 0.052, 0.06] },
    field: '#f0a3b1',
    fieldText: '#3a0616',
  },
];

const getTonePosition = (temperature: number) =>
  clamp((temperature - MELTING_TEMPERATURE) / (MAX_TEMPERATURE - MELTING_TEMPERATURE)) *
  (GLAZE_TONES.length - 1);

export const getToneName = (temperature: number) =>
  temperature < MELTING_TEMPERATURE
    ? 'Сира'
    : GLAZE_TONES[Math.round(getTonePosition(temperature))].name;

/** Між сусідніми глазурями відтінок перетікає, тож кожен градус дає свій колір */
export const getGlaze = (temperature: number): Glaze => {
  const position = getTonePosition(temperature);
  const index = Math.min(GLAZE_TONES.length - 2, Math.floor(position));
  const cooler = GLAZE_TONES[index];
  const hotter = GLAZE_TONES[index + 1];
  const nearest = GLAZE_TONES[Math.round(position)];
  const amount = ease(position - index);
  const mix = (from: Rgb, to: Rgb) => mixRgb(from, to, amount);
  const color = mix(hexToRgb(cooler.color), hexToRgb(hotter.color));

  return {
    name: nearest.name,
    temperature,
    color,
    layers: {
      thin: mix(cooler.layers.thin, hotter.layers.thin),
      thick: mix(cooler.layers.thick, hotter.layers.thick),
    },
    textColor: isDarkField(color) ? '#ffffff' : '#160a06',
    field: hexToRgb(nearest.field),
    fieldText: nearest.fieldText,
  };
};
