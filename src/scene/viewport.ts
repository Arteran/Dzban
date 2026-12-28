import type { Viewport } from '@/types/stage';

const COMPACT_WIDTH = 760;
const MAX_PIXEL_RATIO = 2;
/** На великих екранах малюємо трохи грубіше, зате без ривків */
const MAX_PIXELS = 3_600_000;

export const createViewport = (): Viewport => ({
  width: 0,
  height: 0,
  isCompact: false,
  pixelRatio: 1,
});

export const measureViewport = (viewport: Viewport) => {
  viewport.width = document.documentElement.clientWidth;
  viewport.height = window.innerHeight;
  viewport.isCompact = viewport.width < COMPACT_WIDTH;
  viewport.pixelRatio = Math.min(
    MAX_PIXEL_RATIO,
    window.devicePixelRatio,
    Math.sqrt(MAX_PIXELS / (viewport.width * viewport.height)),
  );
};
