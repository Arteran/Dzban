const GLIDE_DURATION = 2.6;

/** Повільне прокручування: звичайне плавне надто швидке, краплі не встигають стекти */
export const createGlide = () => {
  let glide: { from: number; to: number; elapsed: number } | null = null;

  return {
    start: (to: number) => {
      glide = { from: window.scrollY, to, elapsed: 0 };
    },
    cancel: () => {
      glide = null;
    },
    update: (deltaTime: number) => {
      if (!glide) return;
      glide.elapsed = Math.min(1, glide.elapsed + deltaTime / GLIDE_DURATION);
      const { from, to, elapsed } = glide;
      const eased = elapsed < 0.5 ? 2 * elapsed ** 2 : 1 - 2 * (1 - elapsed) ** 2;
      window.scrollTo(0, from + (to - from) * eased);
      if (elapsed >= 1) glide = null;
    },
  };
};
