import type { Vec3 } from '../../types/geometry';

export const BranchPart = {
  Bark: 0,
  Petal: 1,
  Stamen: 2,
  Leaf: 3,
} as const;

type BranchPartId = (typeof BranchPart)[keyof typeof BranchPart];

export interface BranchVertex {
  /** Точка на стеблі, з якої росте частина */
  root: Vec3;
  /** Зсув від кореня, коли частина розкрита й коли ще в бруньці */
  open: Vec3;
  closed: Vec3;
  normal: Vec3;
  /** Мить росту гілки, коли частина з'являється */
  birth: number;
  part: BranchPartId;
  tint: number;
}

/** Випадковість із зерном: гілка щоразу однакова */
export const createRandom = (seed: number) => {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
};

export const createBranchBuilder = () => {
  const roots: number[] = [];
  const opens: number[] = [];
  const closes: number[] = [];
  const normals: number[] = [];
  const traits: number[] = [];
  const extras: number[] = [];
  let isExtra = false;

  return {
    addVertex: ({ root, open, closed, normal, birth, part, tint }: BranchVertex) => {
      roots.push(...root);
      opens.push(...open);
      closes.push(...closed);
      normals.push(...normal);
      traits.push(birth, part, tint);
      extras.push(isExtra ? 1 : 0);
    },
    /** Усе, що додано після цього, розквітає лише після замовлення */
    startExtraFlowers: () => {
      isExtra = true;
    },
    getAttributes: () => ({ roots, opens, closes, normals, traits, extras }),
  };
};

export type BranchBuilder = ReturnType<typeof createBranchBuilder>;
