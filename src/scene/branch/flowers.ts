import type { Vec3 } from '../../types/geometry';
import { add, cross, normalize, scale, turnBetween } from '../../utils/vector';
import { BranchPart, type BranchBuilder } from './branchBuilder';

const PETAL_COUNT = 5;
const STAMEN_COUNT = 9;
const PETAL_GRID = 6;
/** Два трикутники однієї клітинки пелюстки */
const CELL_CORNERS = [
  [0, 0],
  [1, 0],
  [0, 1],
  [1, 0],
  [1, 1],
  [0, 1],
];
const STAMEN_CORNERS = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
];

interface Blade {
  root: Vec3;
  /** Вісь квітки й напрямок, у який дивиться пелюстка */
  up: Vec3;
  outward: Vec3;
  length: number;
  width: number;
  openAngle: number;
  closedAngle: number;
  cup: number;
  birth: number;
  part: typeof BranchPart.Petal | typeof BranchPart.Leaf;
}

/** Поверхня пелюстки: across від -1 до 1 упоперек, along від 0 до 1 уздовж */
const createBladeSurface = ({ up, outward, length, width, cup }: Blade, angle: number) => {
  const side = normalize(cross(up, outward));
  const direction = normalize(turnBetween(outward, up, angle));
  const normal = normalize(cross(side, direction));

  return (across: number, along: number): Vec3 => {
    const outline = Math.sin(Math.PI * Math.min(0.97, 0.06 + along * 0.86)) ** 0.7;
    const bend = cup * (across ** 2 * width * 0.55 + (along - 0.45) ** 2 * length * 0.9);
    const flat = add(scale(side, width * outline * across), direction, length * along);
    return add(flat, normal, bend);
  };
};

export const addBlade = (builder: BranchBuilder, blade: Blade) => {
  const open = createBladeSurface(blade, blade.openAngle);
  const closed = createBladeSurface(blade, blade.closedAngle);
  const step = 0.04;

  const addPoint = (across: number, along: number) => {
    const point = open(across, along);
    const normal = cross(
      add(open(across + step, along), point, -1),
      add(open(across, along + step), point, -1),
    );
    builder.addVertex({
      root: blade.root,
      open: point,
      closed: scale(closed(across, along), 0.72),
      normal: normalize(normal),
      birth: blade.birth,
      part: blade.part,
      tint: along,
    });
  };

  for (let column = 0; column < PETAL_GRID; column++) {
    for (let row = 0; row < PETAL_GRID; row++) {
      CELL_CORNERS.forEach(([right, top]) =>
        addPoint((column + right) / 3 - 1, (row + top) / PETAL_GRID),
      );
    }
  }
};

interface Flower {
  root: Vec3;
  up: Vec3;
  radius: number;
  birth: number;
}

export const addFlower = (
  builder: BranchBuilder,
  { root, up, radius, birth }: Flower,
  random: () => number,
) => {
  const right = normalize(cross(up, Math.abs(up[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]));
  const forward = cross(up, right);
  const start = random() * 6;

  for (let index = 0; index < PETAL_COUNT; index++) {
    addBlade(builder, {
      root,
      up,
      outward: normalize(turnBetween(right, forward, start + index * 1.2566)),
      length: radius,
      width: radius * 0.56,
      openAngle: 0.34 + (random() - 0.5) * 0.25,
      closedAngle: 1.42,
      cup: 0.55,
      birth,
      part: BranchPart.Petal,
    });
  }

  const size = radius * 0.055;
  for (let index = 0; index < STAMEN_COUNT; index++) {
    const outward = turnBetween(right, forward, index * 2.4);
    const center = add(scale(outward, radius * 0.17 * Math.sqrt(index / 4)), up, radius * 0.3);
    const cornerAt = ([x, y]: number[]) => add(add(center, right, x * size), forward, y * size);

    STAMEN_CORNERS.forEach((corner, side) => {
      const next = STAMEN_CORNERS[(side + 1) % STAMEN_CORNERS.length];
      [add(center, up, size), cornerAt(corner), cornerAt(next)].forEach((point) =>
        builder.addVertex({
          root,
          open: point,
          closed: scale(point, 0.3),
          normal: normalize(add(point, center, -1)),
          birth,
          part: BranchPart.Stamen,
          tint: 1,
        }),
      );
    });
  }
};
