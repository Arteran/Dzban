import type { Vec2 } from './geometry';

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

/** Що сцена щокадру повідомляє компонентам */
export interface StageFrame {
  progress: number;
  viewport: Viewport;
  carousel: number;
  entrance: number;
  pointer: Vec2;
  vase: ScreenPose;
  /** Центри черепків на екрані, поки до них ведуть підписи */
  shards: Vec2[];
  temperature: number;
  coolingTime: number;
  /** Чи лягає на тло біля печі білий текст */
  isFieldDark: boolean;
}
