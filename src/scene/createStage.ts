import { Camera, Scene, WebGLRenderer } from 'three';
import { SCENES, getSceneIndex, type SceneName } from '../data/scenes';
import { VASES } from '../data/vases';
import { useShopStore } from '../store/useShopStore';
import type { Vec2 } from '../types/geometry';
import { hexToRgb, mixRgb } from '../utils/color';
import { clamp, lerp, modulo, ramp } from '../utils/math';
import { reducedMotion } from '../utils/motion';
import { createBackdrop } from './backdrop/createBackdrop';
import { createCarousel } from './controls/createCarousel';
import { getShelf, getVasePlacement } from './layout';
import type { ScreenPose, Viewport } from './types';
import { bakeCrackle, createSurfaceTarget } from './vase/crackle';
import { createVaseMesh, FULL_GLAZE_LEVEL } from './vase/createVaseMesh';
import { getMaxRadius } from './vase/profile';
import { createShards } from './vase/shards';

const COMPACT_WIDTH = 760;
const PITCH = 0.1;
const CRACKLE_AMOUNT = 0.42;

export interface StageFrame {
  progress: number;
  viewport: Viewport;
  carousel: number;
  entrance: number;
  pointer: Vec2;
}

type FrameListener = (frame: StageFrame) => void;

interface StageOptions {
  /** Батьківський елемент екранів: за ним рахується прогрес сторінки */
  track: HTMLElement;
  backdropCanvas: HTMLCanvasElement;
  vaseCanvas: HTMLCanvasElement;
}

const FIELDS = VASES.map((vase) => hexToRgb(vase.field));

const mixAlongShelf = (colors: typeof FIELDS, position: number) => {
  const index = Math.floor(position);
  return mixRgb(
    colors[modulo(index, colors.length)],
    colors[modulo(index + 1, colors.length)],
    position - index,
  );
};

export const createStage = ({ track, backdropCanvas, vaseCanvas }: StageOptions) => {
  const renderer = new WebGLRenderer({ canvas: vaseCanvas, alpha: true, antialias: true });
  const scene = new Scene();
  const camera = new Camera();
  const backdrop = createBackdrop(backdropCanvas);
  const crackle = bakeCrackle(renderer);
  const seamTarget = createSurfaceTarget();
  const vases = VASES.map((vase) => createVaseMesh(vase, crackle.texture, seamTarget.texture));
  const shards = VASES.map((vase) => createShards(vase));
  vases.forEach((mesh) => scene.add(mesh.group));

  const carousel = createCarousel((index) => useShopStore.getState().selectVase(index));
  const listeners = new Set<FrameListener>();
  const viewport: Viewport = { width: 0, height: 0, isCompact: false, pixelRatio: 1 };
  const events = new AbortController();
  let pointer: Vec2 = [0, 0];
  let pointerTarget: Vec2 = [0, 0];
  let progress = 0;
  let entrance = reducedMotion.matches ? 1 : 0;
  let time = 0;
  let previousTimestamp = 0;

  const resize = () => {
    viewport.width = document.documentElement.clientWidth;
    viewport.height = window.innerHeight;
    viewport.isCompact = viewport.width < COMPACT_WIDTH;
    viewport.pixelRatio = Math.min(2, window.devicePixelRatio);
    renderer.setPixelRatio(viewport.pixelRatio);
    renderer.setSize(viewport.width, viewport.height);
    backdrop.resize(viewport);
  };

  const measureProgress = () => {
    const boxes = [...track.children].map((section) => section.getBoundingClientRect());
    const current = boxes.findIndex((box) => box.bottom > 1);
    if (current < 0) return SCENES.length - 1;
    return Math.min(
      SCENES.length - 1,
      current + clamp(-boxes[current].top / boxes[current].height),
    );
  };

  const isInteractive = (target: EventTarget | null) =>
    target instanceof Element && target.closest('button, a, input, label, form') !== null;

  const handlePointerDown = (event: PointerEvent) => {
    if (isInteractive(event.target)) return;
    if (progress < 0.3) carousel.startDrag(event.clientX);
    else return;
    if (event.pointerType === 'mouse') event.preventDefault();
  };

  const handlePointerMove = (event: PointerEvent) => {
    pointerTarget = [
      (event.clientX / viewport.width) * 2 - 1,
      1 - (event.clientY / viewport.height) * 2,
    ];
    carousel.moveDrag(event.clientX, viewport.width);
  };

  const handlePointerUp = (event: PointerEvent) => {
    carousel.endDrag(event.clientX, viewport.width);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (progress > 0.3 || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    carousel.step(event.key === 'ArrowRight' ? 1 : -1);
  };

  const listen = { signal: events.signal };
  window.addEventListener('resize', resize, listen);
  window.addEventListener('pointerdown', handlePointerDown, listen);
  window.addEventListener('pointermove', handlePointerMove, listen);
  window.addEventListener('pointerup', handlePointerUp, listen);
  window.addEventListener('pointercancel', handlePointerUp, listen);
  window.addEventListener('keydown', handleKeyDown, listen);

  const advance = (deltaTime: number) => {
    progress = measureProgress();
    entrance = reducedMotion.matches ? 1 : Math.min(1, entrance + deltaTime / 1.5);
    const follow = Math.min(1, deltaTime * 4);
    const goal: Vec2 = reducedMotion.matches ? [0, 0] : pointerTarget;
    pointer = [lerp(pointer[0], goal[0], follow), lerp(pointer[1], goal[1], follow)];
    carousel.update(deltaTime);
  };

  const draw = () => {
    const { vaseIndex } = useShopStore.getState();
    const position = carousel.getPosition();
    const field = mixAlongShelf(FIELDS, position);
    const sway = reducedMotion.matches ? 0 : Math.sin(time * 0.45) * 0.22;
    const shelf = getShelf({
      viewport,
      progress,
      carousel: position,
      entrance,
      pointerX: pointer[0],
    });
    const isShelfVisible = progress < 0.62;

    vases.forEach((mesh, index) => {
      const vase = VASES[index];
      const isSelected = index === vaseIndex;
      const placement = isSelected
        ? getVasePlacement(viewport, vase, shelf[index], progress)
        : shelf[index];
      const pose: ScreenPose = {
        ...placement,
        yaw: shards[index].facing + sway + shelf[index].offset * 1.7,
        pitch: PITCH,
      };

      mesh.group.visible = isSelected || (isShelfVisible && Math.abs(shelf[index].offset) < 1.7);
      mesh.setLayer(isSelected ? 2 : 1);
      mesh.update(
        pose,
        {
          field,
          glaze: vase.glaze,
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
    });

    const selected = VASES[vaseIndex];
    const placement = getVasePlacement(viewport, selected, shelf[vaseIndex], progress);
    backdrop.render(
      {
        color: field,
        heat: 0,
        shadowStrength: 1,
        mainShadow: {
          x: placement.x,
          y: placement.y + placement.scale * selected.halfHeight,
          size: placement.scale * Math.max(0.6, getMaxRadius(selected)),
        },
        sideShadows:
          ramp(progress, 0.3, 0.55) < 0.98
            ? shelf
                .filter((_, index) => index !== vaseIndex)
                .map(({ x, ground, scale }) => ({ x, y: ground, size: scale }))
            : [],
      },
      viewport,
    );
    renderer.render(scene, camera);
  };

  const renderFrame = (timestamp: number) => {
    const deltaTime = Math.min(0.05, (timestamp - previousTimestamp) / 1000);
    previousTimestamp = timestamp;
    time = reducedMotion.matches ? 3 : timestamp / 1000;

    advance(deltaTime);
    draw();
    const frame: StageFrame = {
      progress,
      viewport,
      carousel: carousel.getPosition(),
      entrance,
      pointer,
    };
    listeners.forEach((listener) => listener(frame));
  };

  const scrollToScene = (name: SceneName, offset = 0) => {
    const section = track.children[getSceneIndex(name)] as HTMLElement;
    window.scrollTo({
      top: section.offsetTop + section.offsetHeight * offset,
      behavior: reducedMotion.matches ? 'auto' : 'smooth',
    });
  };

  resize();
  renderer.setAnimationLoop(renderFrame);

  return {
    scrollToScene,
    selectVase: carousel.select,
    subscribe: (listener: FrameListener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    dispose: () => {
      events.abort();
      renderer.setAnimationLoop(null);
      vases.forEach((mesh) => mesh.dispose());
      crackle.dispose();
      seamTarget.dispose();
      backdrop.dispose();
      renderer.resetState();
      renderer.dispose();
    },
  };
};

export type Stage = ReturnType<typeof createStage>;
