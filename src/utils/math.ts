export const clamp = (value: number, min = 0, max = 1) => Math.max(min, Math.min(max, value));

export const lerp = (from: number, to: number, amount: number) => from + (to - from) * amount;

export const ease = (value: number) => {
  const x = clamp(value);
  return x * x * (3 - 2 * x);
};

/** Плавно росте від 0 до 1, поки значення йде від start до end */
export const ramp = (value: number, start: number, end: number) =>
  ease((value - start) / (end - start));

export const modulo = (value: number, size: number) => ((value % size) + size) % size;

/** Найкоротша відстань по колу, від -size / 2 до size / 2 */
export const wrapDistance = (distance: number, size: number) =>
  modulo(distance + size / 2, size) - size / 2;

export const randomOffset = () => Math.random() - 0.5;
