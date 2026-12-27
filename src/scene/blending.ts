import { CustomBlending, OneFactor, OneMinusSrcAlphaFactor } from 'three';

/** Для шейдерів, що самі множать колір на прозорість */
export const PREMULTIPLIED_BLENDING = {
  blending: CustomBlending,
  blendSrc: OneFactor,
  blendDst: OneMinusSrcAlphaFactor,
} as const;
