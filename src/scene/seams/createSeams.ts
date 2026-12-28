import type { Texture, WebGLRenderer } from 'three';
import type { FreshCrack } from '@/scene/vase/createVaseMesh';
import type { CrackPattern } from '@/scene/vase/shards';
import type { SurfacePoint } from '@/scene/vase/surfacePoint';
import type { Vase } from '@/types/shop';
import { ease } from '@/utils/math';
import { reducedMotion } from '@/utils/motion';
import { createCrackPattern } from './crackPattern';
import { createSeamMap } from './createSeamMap';

const POURING_DURATION = 1.7;

interface Strike {
  vase: Vase;
  pattern: CrackPattern;
  age: number;
}

/** Удар: тріщини розповзаються, їх заливає золото, а готовий шов лягає в розгортку */
export const createSeams = (renderer: WebGLRenderer, crackle: Texture) => {
  const map = createSeamMap(renderer, crackle);
  let strike: Strike | null = null;
  let shake = 0;

  const settle = () => {
    if (strike) map.add(strike.vase, strike.pattern);
    strike = null;
  };

  return {
    texture: map.texture,
    dispose: map.dispose,
    getShake: () => shake,

    getFreshCrack: (): FreshCrack | null =>
      strike && {
        pattern: strike.pattern,
        reach: ease(strike.age / 0.6) * 0.9,
        darkness: 1 - ease((strike.age - 0.5) / 0.7),
        gold: ease((strike.age - 0.45) / 0.8),
      },

    strike: (vase: Vase, point: SurfacePoint) => {
      settle();
      strike = { vase, pattern: createCrackPattern(vase, point), age: 0 };
      shake = 1;
    },
    clear: () => {
      strike = null;
      map.clear();
    },

    update: (deltaTime: number, isInView: boolean) => {
      shake *= Math.exp(-deltaTime * 9);
      if (!strike) return;
      strike.age += deltaTime;
      if (strike.age > POURING_DURATION || !isInView || reducedMotion.matches) settle();
    },
  };
};

export type Seams = ReturnType<typeof createSeams>;
