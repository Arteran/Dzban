import type { Rgb } from '@/types/geometry';
import { mixRgb } from '@/utils/color';
import { reducedMotion } from '@/utils/motion';

const APPROACH_PROGRESS = 0.92;
const FIRED_SPEED = 1.9;
const HEATING_SPEED = 5;

interface KilnFieldInput {
  goal: Rgb;
  progress: number;
  deltaTime: number;
  isFired: boolean;
}

/** Біля печі тло не стрибає за жаром, а наздоганяє його */
export const createKilnField = () => {
  let field: Rgb | null = null;

  return {
    follow: ({ goal, progress, deltaTime, isFired }: KilnFieldInput) => {
      const speed = isFired ? FIRED_SPEED : HEATING_SPEED;
      const isInstant = progress < APPROACH_PROGRESS || reducedMotion.matches;
      field = isInstant || !field ? goal : mixRgb(field, goal, Math.min(1, deltaTime * speed));
      return field;
    },
  };
};
