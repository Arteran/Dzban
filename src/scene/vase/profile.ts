import type { Vase } from '@/types/shop';
import { clamp } from '@/utils/math';

/** Радіус між опорними точками профілю, згладжений сплайном Катмулла — Рома */
export const sampleProfile = (profile: number[], position: number) => {
  const scaled = clamp(position) * (profile.length - 1);
  const index = Math.min(profile.length - 2, Math.floor(scaled));
  const local = scaled - index;
  const before = profile[Math.max(0, index - 1)];
  const from = profile[index];
  const to = profile[index + 1];
  const after = profile[Math.min(profile.length - 1, index + 2)];

  const cubic = 3 * (from - to) + after - before;
  const quadratic = 2 * before - 5 * from + 4 * to - after;
  return from + 0.5 * local * (to - before + local * (quadratic + local * cubic));
};

export const getRadius = (vase: Vase, height: number) =>
  sampleProfile(vase.profile, height / (2 * vase.halfHeight) + 0.5);

export const getMaxRadius = (vase: Vase) => Math.max(...vase.profile);

/** Висота найширшого місця, але не вище за чверть: туди влучає погляд і цифра градусів */
export const getBellyHeight = (vase: Vase) => {
  const widest = vase.profile.indexOf(getMaxRadius(vase)) / (vase.profile.length - 1);
  return Math.min(0.24, widest * 2 - 1) * vase.halfHeight;
};

/** Де ваза звужується найкрутіше: нижче боки, вище шийка. У миски шийки немає */
export const getShoulderHeight = ({ profile, halfHeight }: Vase) => {
  const drops = profile.slice(1).map((radius, index) => profile[index] - radius);
  const steepest = Math.max(...drops);
  if (steepest <= 0) return halfHeight;
  return ((drops.indexOf(steepest) + 0.5) / (profile.length - 1)) * 2 * halfHeight - halfHeight;
};
