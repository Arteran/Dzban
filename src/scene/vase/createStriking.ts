import { VASES } from '@/data/vases';
import type { Turntable } from '@/scene/controls/createTurntable';
import type { Seams } from '@/scene/seams/createSeams';
import { useShopStore } from '@/store/useShopStore';
import type { ScreenPose } from '@/types/stage';
import { createShards } from './shards';
import { findSurfacePoint, getRandomFrontPoint, type SurfacePoint } from './surfacePoint';

/** Удари по вибраній вазі: кожен додає шов і наново ділить її на черепки */
export const createStriking = (seams: Seams, turntable: Turntable) => {
  const shards = VASES.map((vase) => createShards(vase));

  const strike = (point: SurfacePoint) => {
    const { vaseIndex, addSeam } = useShopStore.getState();
    const previousFacing = shards[vaseIndex].facing;

    seams.strike(VASES[vaseIndex], point);
    shards[vaseIndex] = createShards(VASES[vaseIndex], point.angle);
    turntable.shift(previousFacing - shards[vaseIndex].facing);
    addSeam();
  };

  const getSelectedVase = () => VASES[useShopStore.getState().vaseIndex];

  return {
    shards,
    strikeAt: (pose: ScreenPose, x: number, y: number) => {
      const point = findSurfacePoint(getSelectedVase(), pose, x, y);
      if (point) strike(point);
    },
    strikeRandomly: (pose: ScreenPose) => strike(getRandomFrontPoint(getSelectedVase(), pose)),
  };
};
