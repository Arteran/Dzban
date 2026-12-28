import type { Vec2 } from '@/types/geometry';
import type { Viewport } from '@/types/stage';
import { lerp } from '@/utils/math';
import { reducedMotion } from '@/utils/motion';
import type { Carousel } from './createCarousel';
import type { Scroll } from './createScroll';
import type { Turntable } from './createTurntable';

const TAP_DISTANCE = 8;
const FOLLOW_SPEED = 4;
/** Прогрес, на якому вазу можна крутити й бити */
const SHELF_END = 0.3;
const TURNING_RANGE = [0.95, 2.72];
const STRIKING_RANGE = [1.96, 2.8];

interface PointerOptions {
  track: HTMLElement;
  viewport: Viewport;
  scroll: Scroll;
  carousel: Carousel;
  turntable: Turntable;
  onStrike: (x: number, y: number) => void;
}

const isInteractive = (target: EventTarget | null) =>
  target instanceof Element && target.closest('button, a, input, label, form') !== null;

/** Мишка, палець і стрілки: гортають полицю, крутять вазу або б'ють її */
export const createPointer = ({
  track,
  viewport,
  scroll,
  carousel,
  turntable,
  onStrike,
}: PointerOptions) => {
  const events = new AbortController();
  let position: Vec2 = [0, 0];
  let target: Vec2 = [0, 0];
  let tapStart: Vec2 | null = null;

  const isOnShelf = () => scroll.getProgress() < SHELF_END;

  const handlePointerDown = (event: PointerEvent) => {
    if (isInteractive(event.target)) return;

    if (isOnShelf()) carousel.startDrag(event.clientX);
    else if (scroll.isWithin(TURNING_RANGE)) turntable.grab(event.clientX);
    else return;

    tapStart = [event.clientX, event.clientY];
    if (event.pointerType === 'mouse') event.preventDefault();
  };

  const handlePointerMove = (event: PointerEvent) => {
    target = [(event.clientX / viewport.width) * 2 - 1, 1 - (event.clientY / viewport.height) * 2];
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
    if (isTap && scroll.isWithin(STRIKING_RANGE)) onStrike(event.clientX, event.clientY);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (scroll.getProgress() > SHELF_END) return;
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    carousel.step(event.key === 'ArrowRight' ? 1 : -1);
  };

  const listen = { signal: events.signal };
  window.addEventListener('pointerdown', handlePointerDown, listen);
  window.addEventListener('pointermove', handlePointerMove, listen);
  window.addEventListener('pointerup', handlePointerUp, listen);
  window.addEventListener('pointercancel', handlePointerUp, listen);
  window.addEventListener('keydown', handleKeyDown, listen);

  const updateCursor = () => {
    const isHeld = carousel.isDragging() || turntable.isHeld();
    const canGrab = isOnShelf() || scroll.isWithin(TURNING_RANGE);
    const canStrike = scroll.isWithin([STRIKING_RANGE[0], TURNING_RANGE[1]]);
    const idleCursor = canStrike ? 'pointer' : 'grab';
    const cursor = isHeld ? 'grabbing' : idleCursor;
    track.style.cursor = canGrab ? cursor : '';
  };

  return {
    /** Де вказівник, від -1 до 1 по кожній осі */
    getPosition: () => position,

    update: (deltaTime: number) => {
      const follow = Math.min(1, deltaTime * FOLLOW_SPEED);
      const goal: Vec2 = reducedMotion.matches ? [0, 0] : target;
      position = [lerp(position[0], goal[0], follow), lerp(position[1], goal[1], follow)];
      updateCursor();
    },
    dispose: () => events.abort(),
  };
};
