import type { Vec3 } from '../types/geometry';

export const scale = ([x, y, z]: Vec3, amount: number): Vec3 => [
  x * amount,
  y * amount,
  z * amount,
];

export const add = (a: Vec3, b: Vec3, amount = 1): Vec3 => [
  a[0] + b[0] * amount,
  a[1] + b[1] * amount,
  a[2] + b[2] * amount,
];

export const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

export const normalize = (vector: Vec3): Vec3 => scale(vector, 1 / (Math.hypot(...vector) || 1));

/** Напрямок у площині двох осей під кутом angle */
export const turnBetween = (from: Vec3, to: Vec3, angle: number): Vec3 =>
  add(scale(from, Math.cos(angle)), to, Math.sin(angle));
