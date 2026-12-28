import { Camera, Scene, WebGLRenderer } from 'three';
import { SCENES, getSceneIndex, type SceneName } from '../data/scenes';
import { VASES } from '../data/vases';
import { useShopStore } from '../store/useShopStore';
import type { Rgb, Vec2 } from '../types/geometry';
import { isDarkField, mixRgb } from '../utils/color';
import { clamp, ease, lerp, ramp } from '../utils/math';
import { reducedMotion } from '../utils/motion';
import { createBackdrop } from './backdrop/createBackdrop';
import { createBranch } from './branch/createBranch';
import { createCarousel } from './controls/createCarousel';
import { createGlide } from './controls/createGlide';
import { createTurntable } from './controls/createTurntable';
import { createDrips } from './drips/createDrips';
import { createEmbers } from './kiln/createEmbers';
import { createKiln } from './kiln/createKiln';
import { getShelf, getVasePlacement } from './layout';
import { getSceneLook } from './look';
import { createSeams } from './seams/createSeams';
import type { ScreenPose, Viewport } from './types';
import { bakeCrackle } from './vase/crackle';
import { createVaseMesh, FULL_GLAZE_LEVEL } from './vase/createVaseMesh';
import { getMaxRadius } from './vase/profile';
import { projectShards } from './vase/projectShards';
import { createShards } from './vase/shards';
import { findSurfacePoint, getRandomFrontPoint, type SurfacePoint } from './vase/surfacePoint';

const COMPACT_WIDTH = 760;
const PITCH = 0.1;
const CRACKLE_AMOUNT = 0.42;
/** На великих екранах малюємо трохи грубіше, зате без ривків */
const MAX_PIXELS = 3_600_000;
const TAP_DISTANCE = 8;
/** Прогрес, на якому вазу можна крутити й бити */
const TURNING_RANGE = [0.95, 2.72];
const STRIKING_RANGE = [1.96, 2.8];
const LABELS_RANGE = [2.9, 3.8];
const SCROLL_FOLLOW_SPEED = 14;
const SCROLL_KEYS = /Arrow|Page|Home|End/;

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

type FrameListener = (frame: StageFrame) => void;

interface StageOptions {
  /** Батьківський елемент екранів: за ним рахується прогрес сторінки */
  track: HTMLElement;
  backdropCanvas: HTMLCanvasElement;
  vaseCanvas: HTMLCanvasElement;
}

export const createStage = ({ track, backdropCanvas, vaseCanvas }: StageOptions) => {
  const renderer = new WebGLRenderer({ canvas: vaseCanvas, alpha: true, antialias: true });
  const scene = new Scene();
  const camera = new Camera();
  const backdrop = createBackdrop(backdropCanvas);
  const crackle = bakeCrackle(renderer);
  const seams = createSeams(renderer, crackle.texture);
  const vases = VASES.map((vase) => createVaseMesh(vase, crackle.texture, seams.texture));
  const shards = VASES.map((vase) => createShards(vase));
  const drips = createDrips();
  const embers = createEmbers();
  const branch = createBranch();
  vases.forEach((mesh) => scene.add(mesh.group));
  scene.add(drips.mesh, embers.points, branch.mesh);

  const carousel = createCarousel((index) => useShopStore.getState().selectVase(index));
  const kiln = createKiln();
  const glide = createGlide();
  const turntable = createTurntable();
  const listeners = new Set<FrameListener>();
  const viewport: Viewport = { width: 0, height: 0, isCompact: false, pixelRatio: 1 };
  const events = new AbortController();
  let pointer: Vec2 = [0, 0];
  let pointerTarget: Vec2 = [0, 0];
  let sectionTops: number[] = [];
  let progress = 0;
  let entrance = reducedMotion.matches ? 1 : 0;
  let orderFocus = 0;
  let time = 0;
  let previousTimestamp = 0;
  let kilnField: Rgb | null = null;
  let vasePose: ScreenPose = { x: 0, y: 0, scale: 1, yaw: 0, pitch: PITCH };
  let tapStart: Vec2 | null = null;

  const resize = () => {
    viewport.width = document.documentElement.clientWidth;
    viewport.height = window.innerHeight;
    viewport.isCompact = viewport.width < COMPACT_WIDTH;
    viewport.pixelRatio = Math.min(
      2,
      window.devicePixelRatio,
      Math.sqrt(MAX_PIXELS / (viewport.width * viewport.height)),
    );
    renderer.setPixelRatio(viewport.pixelRatio);
    renderer.setSize(viewport.width, viewport.height);
    backdrop.resize(viewport);
  };

  /** Межі екранів запам'ятовуємо: міряти їх щокадру дорого */
  const measureSections = () => {
    sectionTops = [...track.children].map((section) => (section as HTMLElement).offsetTop);
  };

  const getScrollProgress = () => {
    const last = SCENES.length - 1;
    const next = sectionTops.findIndex((top) => top > window.scrollY);
    if (next < 1) return next === 0 ? 0 : last;
    const start = sectionTops[next - 1];
    return next - 1 + (window.scrollY - start) / (sectionTops[next] - start);
  };

  /** Коліщатко крутить сторінку сходинками, а картинка плавно їх наздоганяє */
  const followScroll = (deltaTime: number) => {
    const goal = getScrollProgress();
    const isClose = Math.abs(goal - progress) < 0.0005;
    progress =
      isClose || reducedMotion.matches
        ? goal
        : lerp(progress, goal, 1 - Math.exp(-deltaTime * SCROLL_FOLLOW_SPEED));
  };

  const isWithin = ([start, end]: number[]) => progress > start && progress < end;

  const strike = (point: SurfacePoint) => {
    const { vaseIndex, addSeam } = useShopStore.getState();
    const previousFacing = shards[vaseIndex].facing;

    seams.strike(VASES[vaseIndex], point);
    shards[vaseIndex] = createShards(VASES[vaseIndex], point.angle);
    turntable.shift(previousFacing - shards[vaseIndex].facing);
    addSeam();
  };

  const strikeAt = (x: number, y: number) => {
    const point = findSurfacePoint(VASES[useShopStore.getState().vaseIndex], vasePose, x, y);
    if (point) strike(point);
  };

  const strikeRandomly = () =>
    strike(getRandomFrontPoint(VASES[useShopStore.getState().vaseIndex], vasePose));

  const isInteractive = (target: EventTarget | null) =>
    target instanceof Element && target.closest('button, a, input, label, form') !== null;

  const handlePointerDown = (event: PointerEvent) => {
    if (isInteractive(event.target)) return;

    if (progress < 0.3) carousel.startDrag(event.clientX);
    else if (isWithin(TURNING_RANGE)) turntable.grab(event.clientX);
    else return;

    tapStart = [event.clientX, event.clientY];
    if (event.pointerType === 'mouse') event.preventDefault();
  };

  const handlePointerMove = (event: PointerEvent) => {
    pointerTarget = [
      (event.clientX / viewport.width) * 2 - 1,
      1 - (event.clientY / viewport.height) * 2,
    ];
    carousel.moveDrag(event.clientX, viewport.width);
    turntable.move(event.clientX);
  };

  const handlePointerUp = (event: PointerEvent) => {
    carousel.endDrag(event.clientX, viewport.width);
    turntable.release();

    const isTap =
      event.type === 'pointerup' &&
      tapStart !== null &&
      Math.hypot(event.clientX - tapStart[0], event.clientY - tapStart[1]) < TAP_DISTANCE;
    tapStart = null;
    if (isTap && isWithin(STRIKING_RANGE)) strikeAt(event.clientX, event.clientY);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (SCROLL_KEYS.test(event.key)) glide.cancel();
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
  window.addEventListener('wheel', glide.cancel, { ...listen, passive: true });
  window.addEventListener('touchstart', glide.cancel, { ...listen, passive: true });

  const unsubscribeFromShop = useShopStore.subscribe((state, previous) => {
    if (state.vaseIndex !== previous.vaseIndex) kiln.reset();
    if (state.seamCount === 0 && previous.seamCount > 0) seams.clear();
  });

  const updateCursor = () => {
    const isHeld = carousel.isDragging() || turntable.isHeld();
    const canGrab = progress < 0.3 || isWithin(TURNING_RANGE);
    const idleCursor = isWithin([STRIKING_RANGE[0], TURNING_RANGE[1]]) ? 'pointer' : 'grab';
    const cursor = isHeld ? 'grabbing' : idleCursor;
    track.style.cursor = canGrab ? cursor : '';
  };

  const advance = (deltaTime: number) => {
    followScroll(deltaTime);
    entrance = reducedMotion.matches ? 1 : Math.min(1, entrance + deltaTime / 1.5);
    const follow = Math.min(1, deltaTime * 4);
    const goal: Vec2 = reducedMotion.matches ? [0, 0] : pointerTarget;
    pointer = [lerp(pointer[0], goal[0], follow), lerp(pointer[1], goal[1], follow)];
    carousel.update(deltaTime);
    glide.update(deltaTime);
    turntable.update(deltaTime);
    seams.update(deltaTime, progress > 1.9 && progress < 2.9);

    const { orderStatus } = useShopStore.getState();
    const focusStep = reducedMotion.matches ? 1 : deltaTime / 0.7;
    orderFocus = clamp(orderFocus + (orderStatus === 'filling' ? focusStep : -focusStep));
    branch.advance(deltaTime, orderStatus);
    updateCursor();
    kiln.update(deltaTime, useShopStore.getState().firedTemperature, progress < 1.8);
  };

  /** Біля печі тло не стрибає за жаром, а наздоганяє його */
  const followKilnField = (goal: Rgb, deltaTime: number, isFired: boolean) => {
    const isFar = progress < 0.92;
    kilnField =
      isFar || reducedMotion.matches || !kilnField
        ? goal
        : mixRgb(kilnField, goal, Math.min(1, deltaTime * (isFired ? 1.9 : 5)));
    return kilnField;
  };

  const draw = (deltaTime: number): StageFrame => {
    const { vaseIndex, firedTemperature, seamCount } = useShopStore.getState();
    const vase = VASES[vaseIndex];
    const carouselPosition = carousel.getPosition();
    const look = getSceneLook({
      progress,
      carousel: carouselPosition,
      vase,
      firedTemperature,
      glow: kiln.getGlow(),
    });
    const kilnColor = followKilnField(look.kilnField, deltaTime, firedTemperature !== null);
    const field = mixRgb(
      progress > 0.89 ? kilnColor : look.shelfField,
      look.finalField,
      ramp(progress, 2.8, 3.06),
    );

    const sway = reducedMotion.matches ? 0 : Math.sin(time * 0.45) * 0.22;
    const shelf = getShelf({
      viewport,
      progress,
      carousel: carouselPosition,
      entrance,
      pointerX: pointer[0],
    });
    const placement = getVasePlacement(
      viewport,
      vase,
      shelf[vaseIndex],
      progress,
      ease(orderFocus),
    );
    const tremble =
      kiln.isHeating() && !reducedMotion.matches ? Math.sin(time * 71) * kiln.getGlow() * 1.1 : 0;
    const turns = ramp(progress, 1.7, 2.1) + ramp(progress, 2.68, 3.04);
    const jolt = reducedMotion.matches ? 0 : seams.getShake() * Math.sin(time * 90) * 7;
    const handAngle = turntable.getAngle() * (1 - ramp(progress, 2.72, 2.98));
    const pose: ScreenPose = {
      ...placement,
      x: placement.x + tremble + jolt,
      yaw:
        shards[vaseIndex].facing +
        sway +
        shelf[vaseIndex].offset * 1.7 +
        turns * Math.PI * 2 +
        handAngle,
      pitch: PITCH,
    };

    vasePose = pose;

    vases.forEach((mesh, index) => {
      const isSelected = index === vaseIndex;
      const { offset, x, y, scale } = shelf[index];
      mesh.group.visible = isSelected || (progress < 0.62 && Math.abs(offset) < 1.7);
      mesh.setLayer(isSelected ? 2 : 1);
      if (!mesh.group.visible) return;

      if (isSelected) {
        mesh.update(
          pose,
          {
            ...look,
            field,
            shards: shards[index],
            crack: seams.getFreshCrack(),
            hasSeams: seamCount > 0 && (firedTemperature !== null || progress > 1.9),
          },
          viewport,
          time,
        );
        return;
      }
      mesh.update(
        { x, y, scale, yaw: shards[index].facing + sway + offset * 1.7, pitch: PITCH },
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
    });

    drips.update({ progress, color: look.glazeField, vaseIndex, viewport, time });
    embers.update(pose, look.heat, viewport, time);
    branch.update({ progress, vase, pose, field, pointerX: pointer[0], viewport, time });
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
        sideShadows:
          progress < 0.54
            ? shelf
                .filter((_, index) => index !== vaseIndex)
                .map(({ x, ground, scale }) => ({ x, y: ground, size: scale }))
            : [],
      },
      viewport,
    );
    renderer.render(scene, camera);

    return {
      progress,
      viewport,
      carousel: carouselPosition,
      entrance,
      pointer,
      vase: pose,
      shards: isWithin(LABELS_RANGE) ? projectShards(shards[vaseIndex], pose, look.spread) : [],
      temperature: kiln.getTemperature(),
      coolingTime: kiln.getCoolingTime(),
      isFieldDark: isDarkField(kilnColor),
    };
  };

  const renderFrame = (timestamp: number) => {
    const deltaTime = Math.min(0.05, (timestamp - previousTimestamp) / 1000);
    previousTimestamp = timestamp;
    time = reducedMotion.matches ? 3 : timestamp / 1000;

    advance(deltaTime);
    const frame = draw(deltaTime);
    listeners.forEach((listener) => listener(frame));
  };

  const getSceneTop = (name: SceneName, offset: number) => {
    const section = track.children[getSceneIndex(name)] as HTMLElement;
    return section.offsetTop + section.offsetHeight * offset;
  };

  const goToKiln = () => {
    const top = getSceneTop('kiln', 0.12);
    if (reducedMotion.matches) window.scrollTo(0, top);
    else glide.start(top);
  };

  const startFiring = () => {
    if (kiln.isHeating() || progress < 0.8 || progress > 1.9) return;
    const { firedTemperature, startFiring: markHeating } = useShopStore.getState();
    glide.cancel();
    kiln.start(firedTemperature !== null);
    markHeating();
  };

  const stopFiring = () => {
    if (kiln.isHeating()) useShopStore.getState().finishFiring(kiln.stop());
  };

  const scrollToScene = (name: SceneName, offset = 0) => {
    window.scrollTo({
      top: getSceneTop(name, offset),
      behavior: reducedMotion.matches ? 'auto' : 'smooth',
    });
  };

  resize();
  const sectionsObserver = new ResizeObserver(measureSections);
  sectionsObserver.observe(track);
  measureSections();
  progress = getScrollProgress();
  renderer.setAnimationLoop(renderFrame);

  return {
    scrollToScene,
    goToKiln,
    startFiring,
    stopFiring,
    strike: strikeRandomly,
    selectVase: carousel.select,
    subscribe: (listener: FrameListener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    dispose: () => {
      events.abort();
      sectionsObserver.disconnect();
      unsubscribeFromShop();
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

export type Stage = ReturnType<typeof createStage>;
