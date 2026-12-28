import { Camera, Scene, WebGLRenderer } from 'three';
import { VASES } from '@/data/vases';
import type { Rgb } from '@/types/geometry';
import type { OrderStatus } from '@/types/shop';
import type { ScreenPose, Viewport } from '@/types/stage';
import { createBackdrop } from './backdrop/createBackdrop';
import { createBranch } from './branch/createBranch';
import { createDrips } from './drips/createDrips';
import { createEmbers } from './kiln/createEmbers';
import type { ShelfPlacement } from './layout';
import { CRACKLE_AMOUNT, type SceneLook } from './look';
import { createSeams } from './seams/createSeams';
import { bakeCrackle } from './vase/crackle';
import { createVaseMesh, FULL_GLAZE_LEVEL } from './vase/createVaseMesh';
import { getMaxRadius } from './vase/profile';
import type { Shards } from './vase/shards';
import { getShelfYaw, VASE_PITCH } from './vasePose';

/** Далі цього прогресу сусідніх ваз на полиці вже не видно */
const SHELF_GONE = 0.62;
const SHELF_SHADOWS_GONE = 0.54;

interface PainterOptions {
  backdropCanvas: HTMLCanvasElement;
  vaseCanvas: HTMLCanvasElement;
}

export interface Picture {
  viewport: Viewport;
  progress: number;
  time: number;
  vaseIndex: number;
  look: SceneLook;
  field: Rgb;
  pose: ScreenPose;
  shelf: ShelfPlacement[];
  shards: Shards[];
  sway: number;
  hasSeams: boolean;
  pointerX: number;
}

/** Усе, що малюється: тло на своєму полотні, а вази, краплі, іскри й гілка на другому */
export const createPainter = ({ backdropCanvas, vaseCanvas }: PainterOptions) => {
  const renderer = new WebGLRenderer({ canvas: vaseCanvas, alpha: true, antialias: true });
  const scene = new Scene();
  const camera = new Camera();
  const backdrop = createBackdrop(backdropCanvas);
  const crackle = bakeCrackle(renderer);
  const seams = createSeams(renderer, crackle.texture);
  const vases = VASES.map((vase) => createVaseMesh(vase, crackle.texture, seams.texture));
  const drips = createDrips();
  const embers = createEmbers();
  const branch = createBranch();
  vases.forEach((mesh) => scene.add(mesh.group));
  scene.add(drips.mesh, embers.points, branch.mesh);

  const paintSelectedVase = (picture: Picture) => {
    const { vaseIndex, pose, look, field, shards, hasSeams, viewport, time } = picture;
    const mesh = vases[vaseIndex];
    mesh.group.visible = true;
    mesh.setLayer(2);
    mesh.update(
      pose,
      { ...look, field, shards: shards[vaseIndex], crack: seams.getFreshCrack(), hasSeams },
      viewport,
      time,
    );
  };

  const paintShelfVase = (picture: Picture, index: number) => {
    const { progress, field, shards, sway, viewport, time } = picture;
    const { offset, x, y, scale } = picture.shelf[index];
    const mesh = vases[index];
    mesh.group.visible = progress < SHELF_GONE && Math.abs(offset) < 1.7;
    mesh.setLayer(1);
    if (!mesh.group.visible) return;

    mesh.update(
      { x, y, scale, yaw: getShelfYaw(shards[index].facing, sway, offset), pitch: VASE_PITCH },
      {
        field,
        glaze: VASES[index].glaze,
        glazeLevel: FULL_GLAZE_LEVEL,
        crackleAmount: CRACKLE_AMOUNT,
        heat: 0,
        spread: 0,
        shards: shards[index],
        crack: null,
        hasSeams: false,
      },
      viewport,
      time,
    );
  };

  const paintBackdrop = ({ vaseIndex, look, field, pose, shelf, progress, viewport }: Picture) => {
    const vase = VASES[vaseIndex];
    const neighbours = progress < SHELF_SHADOWS_GONE ? shelf.toSpliced(vaseIndex, 1) : [];

    backdrop.render(
      {
        color: field,
        heat: look.heat * 0.8,
        shadowStrength: look.shadowStrength,
        mainShadow: {
          x: pose.x,
          y: pose.y + pose.scale * vase.halfHeight,
          size: pose.scale * Math.max(0.6, getMaxRadius(vase)),
        },
        sideShadows: neighbours.map(({ x, ground, scale }) => ({ x, y: ground, size: scale })),
      },
      viewport,
    );
  };

  return {
    seams,

    resize: (viewport: Viewport) => {
      renderer.setPixelRatio(viewport.pixelRatio);
      renderer.setSize(viewport.width, viewport.height);
      backdrop.resize(viewport);
    },
    start: (onFrame: (timestamp: number) => void) => renderer.setAnimationLoop(onFrame),
    growBranch: (deltaTime: number, orderStatus: OrderStatus) =>
      branch.advance(deltaTime, orderStatus),

    paint: (picture: Picture) => {
      const { vaseIndex, look, field, pose, progress, pointerX, viewport, time } = picture;
      vases.forEach((_, index) => {
        if (index === vaseIndex) paintSelectedVase(picture);
        else paintShelfVase(picture, index);
      });

      drips.update({ progress, color: look.glazeField, vaseIndex, viewport, time });
      embers.update(pose, look.heat, viewport, time);
      branch.update({ progress, vase: VASES[vaseIndex], pose, field, pointerX, viewport, time });
      paintBackdrop(picture);
      renderer.render(scene, camera);
    },

    dispose: () => {
      renderer.setAnimationLoop(null);
      vases.forEach((mesh) => mesh.dispose());
      drips.dispose();
      embers.dispose();
      branch.dispose();
      crackle.dispose();
      seams.dispose();
      backdrop.dispose();
      renderer.resetState();
      renderer.dispose();
    },
  };
};
