import { VASES } from '@/data/vases';
import { useShopStore } from '@/store/useShopStore';
import type { ScreenPose, StageFrame } from '@/types/stage';
import { isDarkField, mixRgb } from '@/utils/color';
import { clamp, ease, ramp } from '@/utils/math';
import { reducedMotion } from '@/utils/motion';
import { createCarousel } from './controls/createCarousel';
import { createPointer } from './controls/createPointer';
import { createScroll } from './controls/createScroll';
import { createTurntable } from './controls/createTurntable';
import { createPainter } from './createPainter';
import { createKiln } from './kiln/createKiln';
import { createKilnField } from './kiln/createKilnField';
import { getShelf, getVasePlacement } from './layout';
import { getSceneLook } from './look';
import { createStriking } from './vase/createStriking';
import { projectShards } from './vase/projectShards';
import { getShelfYaw, getSway, getVasePose, VASE_PITCH } from './vasePose';
import { createViewport, measureViewport } from './viewport';

const FIRING_RANGE = [0.8, 1.9];
const SEAMS_RANGE = [1.9, 2.9];
const LABELS_RANGE = [2.9, 3.8];
const ENTRANCE_DURATION = 1.5;
const ORDER_FOCUS_DURATION = 0.7;

type FrameListener = (frame: StageFrame) => void;

interface StageOptions {
  /** Батьківський елемент екранів: за ним рахується прогрес сторінки */
  track: HTMLElement;
  backdropCanvas: HTMLCanvasElement;
  vaseCanvas: HTMLCanvasElement;
}

/** Зводить докупи керування, стан магазину й малювання */
export const createStage = ({ track, backdropCanvas, vaseCanvas }: StageOptions) => {
  const viewport = createViewport();
  const painter = createPainter({ backdropCanvas, vaseCanvas });
  const { seams } = painter;
  const scroll = createScroll(track);
  const carousel = createCarousel((index) => useShopStore.getState().selectVase(index));
  const turntable = createTurntable();
  const striking = createStriking(seams, turntable);
  const kiln = createKiln();
  const kilnField = createKilnField();
  const listeners = new Set<FrameListener>();
  let vasePose: ScreenPose = { x: 0, y: 0, scale: 1, yaw: 0, pitch: VASE_PITCH };
  let entrance = reducedMotion.matches ? 1 : 0;
  let orderFocus = 0;
  let time = 0;
  let previousTimestamp = 0;

  const pointer = createPointer({
    track,
    viewport,
    scroll,
    carousel,
    turntable,
    onStrike: (x, y) => striking.strikeAt(vasePose, x, y),
  });

  const resize = () => {
    measureViewport(viewport);
    painter.resize(viewport);
  };

  const unsubscribeFromShop = useShopStore.subscribe((state, previous) => {
    if (state.vaseIndex !== previous.vaseIndex) kiln.reset();
    if (state.seamCount === 0 && previous.seamCount > 0) seams.clear();
  });

  const advance = (deltaTime: number) => {
    const { orderStatus, firedTemperature } = useShopStore.getState();
    scroll.update(deltaTime);
    pointer.update(deltaTime);
    carousel.update(deltaTime);
    turntable.update(deltaTime);
    seams.update(deltaTime, scroll.isWithin(SEAMS_RANGE));
    painter.growBranch(deltaTime, orderStatus);
    kiln.update(deltaTime, firedTemperature, scroll.getProgress() < 1.8);

    entrance = reducedMotion.matches ? 1 : Math.min(1, entrance + deltaTime / ENTRANCE_DURATION);
    const focusStep = reducedMotion.matches ? 1 : deltaTime / ORDER_FOCUS_DURATION;
    orderFocus = clamp(orderFocus + (orderStatus === 'filling' ? focusStep : -focusStep));
  };

  const draw = (deltaTime: number): StageFrame => {
    const { vaseIndex, firedTemperature, seamCount } = useShopStore.getState();
    const { shards } = striking;
    const vase = VASES[vaseIndex];
    const progress = scroll.getProgress();
    const carouselPosition = carousel.getPosition();
    const pointerPosition = pointer.getPosition();
    const glow = kiln.getGlow();
    const isFired = firedTemperature !== null;

    const look = getSceneLook({
      progress,
      carousel: carouselPosition,
      vase,
      firedTemperature,
      glow,
    });
    const kilnColor = kilnField.follow({ goal: look.kilnField, progress, deltaTime, isFired });
    const field = mixRgb(
      progress > 0.89 ? kilnColor : look.shelfField,
      look.finalField,
      ramp(progress, 2.8, 3.06),
    );

    const sway = getSway(time);
    const shelf = getShelf({
      viewport,
      progress,
      carousel: carouselPosition,
      entrance,
      pointerX: pointerPosition[0],
    });
    const place = shelf[vaseIndex];
    vasePose = getVasePose({
      placement: getVasePlacement(viewport, vase, place, progress, ease(orderFocus)),
      shelfYaw: getShelfYaw(shards[vaseIndex].facing, sway, place.offset),
      progress,
      time,
      handAngle: turntable.getAngle(),
      shake: seams.getShake(),
      heating: kiln.isHeating() ? glow : 0,
    });

    painter.paint({
      viewport,
      progress,
      time,
      vaseIndex,
      look,
      field,
      pose: vasePose,
      shelf,
      shards,
      sway,
      hasSeams: seamCount > 0 && (isFired || progress > 1.9),
      pointerX: pointerPosition[0],
    });

    return {
      progress,
      viewport,
      carousel: carouselPosition,
      entrance,
      pointer: pointerPosition,
      vase: vasePose,
      shards: scroll.isWithin(LABELS_RANGE)
        ? projectShards(shards[vaseIndex], vasePose, look.spread)
        : [],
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

  const startFiring = () => {
    if (kiln.isHeating() || !scroll.isWithin(FIRING_RANGE)) return;
    const { firedTemperature, startFiring: markHeating } = useShopStore.getState();
    scroll.cancelGlide();
    kiln.start(firedTemperature !== null);
    markHeating();
  };

  const stopFiring = () => {
    if (kiln.isHeating()) useShopStore.getState().finishFiring(kiln.stop());
  };

  resize();
  window.addEventListener('resize', resize);
  painter.start(renderFrame);

  return {
    scrollToScene: scroll.scrollTo,
    goToKiln: () => scroll.glideTo('kiln', 0.12),
    startFiring,
    stopFiring,
    strike: () => striking.strikeRandomly(vasePose),
    selectVase: carousel.select,
    subscribe: (listener: FrameListener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    dispose: () => {
      window.removeEventListener('resize', resize);
      pointer.dispose();
      scroll.dispose();
      unsubscribeFromShop();
      painter.dispose();
    },
  };
};

export type Stage = ReturnType<typeof createStage>;
