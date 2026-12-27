export interface Viewport {
  width: number;
  height: number;
  isCompact: boolean;
  pixelRatio: number;
}

/** Місце на екрані в пікселях: центр, розмір одиниці сцени й поворот */
export interface ScreenPose {
  x: number;
  y: number;
  scale: number;
  yaw: number;
  pitch: number;
}
