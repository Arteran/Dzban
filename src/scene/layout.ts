import { VASES } from '../data/vases';
import type { Vase } from '../types/shop';
import { ease, lerp, ramp, wrapDistance } from '../utils/math';
import type { ScreenPose, Viewport } from './types';
import { getMaxRadius } from './vase/profile';

type Placement = Pick<ScreenPose, 'x' | 'y' | 'scale'>;

export interface ShelfPlacement extends Placement {
  /** Скільки ваз між цією й вибраною */
  offset: number;
  ground: number;
}

interface ShelfInput {
  viewport: Viewport;
  progress: number;
  carousel: number;
  entrance: number;
  pointerX: number;
}

const fitToScreen = (viewport: Viewport, byHeight: number, byWidth: number) =>
  Math.min(viewport.height * byHeight, viewport.width * byWidth);

/** Місця всіх ваз на полиці першого екрана */
export const getShelf = ({ viewport, progress, carousel, entrance, pointerX }: ShelfInput) => {
  const { width, height, isCompact } = viewport;
  const leaving = ramp(progress, 0.12, 0.62);
  const arrived = ease((entrance - 0.12) / 0.88);
  const baseScale = isCompact
    ? fitToScreen(viewport, 0.16, 0.33)
    : fitToScreen(viewport, 0.212, 0.21);
  const gap = width * (isCompact ? 0.62 : 0.455) * (1 + leaving * 0.9 + (1 - arrived) * 0.55);
  const parallax = isCompact ? 0 : pointerX * 5 * (1 - leaving);

  return VASES.map((vase, index): ShelfPlacement => {
    const offset = wrapDistance(index - carousel, VASES.length);
    const distance = Math.min(1, Math.abs(offset));
    const scale = baseScale * vase.shelfScale * (1 - 0.36 * distance);
    const drop = distance < 0.5 ? (1 - arrived) * height * 0.05 : 0;
    const ground = height * ((isCompact ? 0.635 : 0.815) - 0.035 * distance) + drop;

    return {
      offset,
      ground,
      scale,
      x: width / 2 + offset * gap + parallax,
      y: ground - scale * vase.halfHeight,
    };
  });
};

const mixPlacement = (from: Placement, to: Placement, amount: number): Placement => ({
  x: lerp(from.x, to.x, amount),
  y: lerp(from.y, to.y, amount),
  scale: lerp(from.scale, to.scale, amount),
});

/** Шлях вибраної вази: полиця, велика посередині */
export const getVasePlacement = (
  viewport: Viewport,
  vase: Vase,
  shelf: Placement,
  progress: number,
): Placement => {
  const { width, height, isCompact } = viewport;
  const radius = getMaxRadius(vase);
  const closeUp: Placement = {
    x: width / 2,
    y: height * (isCompact ? 0.3 : 0.49),
    scale: fitToScreen(
      viewport,
      (isCompact ? 0.46 : 0.74) / (2 * vase.halfHeight),
      (isCompact ? 0.36 : 0.19) / radius,
    ),
  };

  return mixPlacement(shelf, closeUp, ramp(progress, 0.3, 0.98));
};
