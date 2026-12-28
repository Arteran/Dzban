import type { Rgb } from '../types/geometry';
import { lerp } from './math';

export const hexToRgb = (hex: string): Rgb => [
  parseInt(hex.slice(1, 3), 16) / 255,
  parseInt(hex.slice(3, 5), 16) / 255,
  parseInt(hex.slice(5, 7), 16) / 255,
];

export const mixRgb = (from: Rgb, to: Rgb, amount: number): Rgb => [
  lerp(from[0], to[0], amount),
  lerp(from[1], to[1], amount),
  lerp(from[2], to[2], amount),
];

const toLinear = (channel: number) =>
  channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;

const getLuminance = ([red, green, blue]: Rgb) =>
  0.2126 * toLinear(red) + 0.7152 * toLinear(green) + 0.0722 * toLinear(blue);

/** Чи читається білий текст на цьому тлі (контраст 4.5 : 1) */
export const isDarkField = (color: Rgb) => 1.05 / (getLuminance(color) + 0.05) >= 4.5;

export const toCssColor = (color: Rgb) =>
  `rgb(${color.map((channel) => Math.round(channel * 255)).join(' ')})`;
