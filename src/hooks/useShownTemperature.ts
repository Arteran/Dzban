import { ROOM_TEMPERATURE } from '../data/glazes';
import type { StageFrame } from '../scene/createStage';
import { useSelectedVase } from '../store/useShopStore';
import { lerp, ramp } from '../utils/math';

/** Якщо піч не чіпали, градуси самі дорастають до типових, поки сторінку гортають */
export function useShownTemperature() {
  const { defaultTemperature } = useSelectedVase();

  return ({ progress, temperature }: StageFrame) => {
    const scrolled = lerp(ROOM_TEMPERATURE, defaultTemperature, ramp(progress, 1.32, 1.52));
    return Math.round(Math.max(temperature, scrolled));
  };
}
