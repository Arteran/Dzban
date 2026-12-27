import { VASES } from '../../data/vases';
import { clamp, lerp, modulo, wrapDistance } from '../../utils/math';
import { reducedMotion } from '../../utils/motion';

const SWIPE_DISTANCE = 40;
const TAP_DISTANCE = 8;
/** Частка ширини екрана, за яку полиця зсувається на одну вазу */
const STEP_WIDTH = 0.42;

export const createCarousel = (onSelect: (index: number) => void) => {
  let position = 0;
  let target = 0;
  let drag: { x: number; target: number } | null = null;

  const settle = (nextTarget: number) => {
    target = nextTarget;
    onSelect(modulo(Math.round(nextTarget), VASES.length));
  };

  return {
    getPosition: () => position,
    isDragging: () => drag !== null,

    select: (index: number) => {
      const current = Math.round(target);
      settle(current + wrapDistance(index - current, VASES.length));
    },
    step: (direction: number) => settle(Math.round(target) + direction),

    startDrag: (x: number) => {
      drag = { x, target };
    },
    moveDrag: (x: number, width: number) => {
      if (drag) target = drag.target - (x - drag.x) / (width * STEP_WIDTH);
    },
    endDrag: (x: number, width: number) => {
      if (!drag) return;
      const distance = x - drag.x;
      const start = drag.target;
      drag = null;

      if (Math.abs(distance) > SWIPE_DISTANCE) {
        const steps = Math.max(1, Math.round(Math.abs(distance) / (width * STEP_WIDTH)));
        settle(start - Math.sign(distance) * steps);
        return;
      }
      const fromCenter = x - width / 2;
      const isSideTap = Math.abs(distance) < TAP_DISTANCE && Math.abs(fromCenter) > width * 0.3;
      settle(isSideTap ? start + Math.sign(fromCenter) : start);
    },

    update: (deltaTime: number) => {
      const speed = drag ? 16 : 5.5;
      const amount = reducedMotion.matches ? 1 : clamp(deltaTime * speed);
      position = Math.abs(target - position) < 0.0005 ? target : lerp(position, target, amount);
    },
  };
};

export type Carousel = ReturnType<typeof createCarousel>;
