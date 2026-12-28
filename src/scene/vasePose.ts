import type { ScreenPose } from '@/types/stage';
import { ramp } from '@/utils/math';
import { reducedMotion } from '@/utils/motion';

export const VASE_PITCH = 0.1;
/** На скільки сусідні вази на полиці розвернуті одна від одної */
const SHELF_TURN = 1.7;

/** Легке погойдування, поки вазу не чіпають */
export const getSway = (time: number) => (reducedMotion.matches ? 0 : Math.sin(time * 0.45) * 0.22);

export const getShelfYaw = (facing: number, sway: number, offset: number) =>
  facing + sway + offset * SHELF_TURN;

interface VasePoseInput {
  placement: Pick<ScreenPose, 'x' | 'y' | 'scale'>;
  shelfYaw: number;
  progress: number;
  time: number;
  handAngle: number;
  /** Дрижання від удару, від 0 до 1 */
  shake: number;
  /** Дрижання від жару, від 0 до 1 */
  heating: number;
}

/** Вибрана ваза: до місця на екрані додаються оберти між екранами й дрижання */
export const getVasePose = ({
  placement,
  shelfYaw,
  progress,
  time,
  handAngle,
  shake,
  heating,
}: VasePoseInput): ScreenPose => {
  const turns = ramp(progress, 1.7, 2.1) + ramp(progress, 2.68, 3.04);
  const tremble = reducedMotion.matches ? 0 : Math.sin(time * 71) * heating * 1.1;
  const jolt = reducedMotion.matches ? 0 : shake * Math.sin(time * 90) * 7;

  return {
    ...placement,
    x: placement.x + tremble + jolt,
    yaw: shelfYaw + turns * Math.PI * 2 + handAngle * (1 - ramp(progress, 2.72, 2.98)),
    pitch: VASE_PITCH,
  };
};
