import { getSceneIndex, SCENES, type SceneName } from '@/data/scenes';
import { lerp } from '@/utils/math';
import { reducedMotion } from '@/utils/motion';
import { createGlide } from './createGlide';

const FOLLOW_SPEED = 14;
const SCROLL_KEYS = /Arrow|Page|Home|End/;

/** Прокручування сторінки, перелічене в екрани: 1.5 — середина печі */
export const createScroll = (track: HTMLElement) => {
  const glide = createGlide();
  const events = new AbortController();
  let sectionTops: number[] = [];

  /** Межі екранів запам'ятовуємо: міряти їх щокадру дорого */
  const measureSections = () => {
    sectionTops = [...track.children].map((section) => (section as HTMLElement).offsetTop);
  };

  const getGoal = () => {
    const last = SCENES.length - 1;
    const next = sectionTops.findIndex((top) => top > window.scrollY);
    if (next < 1) return next === 0 ? 0 : last;
    const start = sectionTops[next - 1];
    return next - 1 + (window.scrollY - start) / (sectionTops[next] - start);
  };

  const getSceneTop = (name: SceneName, offset: number) => {
    const section = track.children[getSceneIndex(name)] as HTMLElement;
    return section.offsetTop + section.offsetHeight * offset;
  };

  const listen = { signal: events.signal };
  window.addEventListener('wheel', glide.cancel, { ...listen, passive: true });
  window.addEventListener('touchstart', glide.cancel, { ...listen, passive: true });
  window.addEventListener(
    'keydown',
    (event) => {
      if (SCROLL_KEYS.test(event.key)) glide.cancel();
    },
    listen,
  );

  const sectionsObserver = new ResizeObserver(measureSections);
  sectionsObserver.observe(track);
  measureSections();
  let progress = getGoal();

  /** Коліщатко крутить сторінку сходинками, а картинка плавно їх наздоганяє */
  const followPage = (deltaTime: number) => {
    const goal = getGoal();
    const isClose = Math.abs(goal - progress) < 0.0005;
    progress =
      isClose || reducedMotion.matches
        ? goal
        : lerp(progress, goal, 1 - Math.exp(-deltaTime * FOLLOW_SPEED));
  };

  return {
    getProgress: () => progress,
    isWithin: ([start, end]: number[]) => progress > start && progress < end,
    cancelGlide: glide.cancel,

    glideTo: (name: SceneName, offset = 0) => {
      const top = getSceneTop(name, offset);
      if (reducedMotion.matches) window.scrollTo(0, top);
      else glide.start(top);
    },
    scrollTo: (name: SceneName, offset = 0) => {
      window.scrollTo({
        top: getSceneTop(name, offset),
        behavior: reducedMotion.matches ? 'auto' : 'smooth',
      });
    },

    update: (deltaTime: number) => {
      followPage(deltaTime);
      glide.update(deltaTime);
    },
    dispose: () => {
      events.abort();
      sectionsObserver.disconnect();
    },
  };
};

export type Scroll = ReturnType<typeof createScroll>;
