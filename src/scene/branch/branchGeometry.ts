import { BufferGeometry, Float32BufferAttribute } from 'three';
import type { Vec3 } from '../../types/geometry';
import { lerp } from '../../utils/math';
import { add, cross, normalize, scale, turnBetween } from '../../utils/vector';
import { BranchPart, createBranchBuilder, createRandom, type BranchBuilder } from './branchBuilder';
import { addBlade, addFlower } from './flowers';

const SEED = 71;
const EXTRA_FLOWERS_SEED = 29;
const SIDES = 7;

/** Стебло, пагони на ньому й гілочки на пагонах */
type Level = 0 | 1 | 2;

const FLOWER_PLACES: Record<Level, number[]> = { 0: [0.62, 1], 1: [0.4, 0.74, 1], 2: [1] };
const EXTRA_FLOWER_PLACES: Record<Level, number[]> = {
  0: [0.5, 0.76, 0.88],
  1: [0.22, 0.58, 0.88],
  2: [0.5],
};

interface Limb {
  start: Vec3;
  direction: Vec3;
  length: number;
  startRadius: number;
  endRadius: number;
  startBirth: number;
  endBirth: number;
  level: Level;
}

interface LimbPoint {
  center: Vec3;
  direction: Vec3;
  birth: number;
}

interface FlowerPlace extends LimbPoint {
  level: Level;
}

type Random = () => number;

/** Стебло росте ривками: кожен четвертий крок різко міняє напрямок */
const tracePath = ({ start, direction, length, level }: Limb, random: Random) => {
  const count = Math.max(4, Math.round(length / 0.085));
  const offset = () => random() - 0.5;
  const isStem = level === 0;
  const centers = [start];
  const directions = [normalize(direction)];

  for (let index = 0; index < count; index++) {
    const bend = index % 4 === 3 ? 0.75 : 0.16;
    const [x, y, z] = directions[index];
    const next = normalize([
      x + offset() * bend + (isStem ? 0.03 : 0),
      y + offset() * bend * 0.5 + (isStem ? -0.004 : 0.015),
      z + offset() * bend,
    ]);
    centers.push(add(centers[index], next, length / count));
    directions.push(next);
  }
  return { centers, directions, count };
};

const addBark = (builder: BranchBuilder, limb: Limb, path: ReturnType<typeof tracePath>) => {
  const addPoint = (index: number, angle: number) => {
    const along = index / path.count;
    const direction = path.directions[index];
    const side = normalize(cross(direction, [0.3, 0.1, 1]));
    const outward = turnBetween(side, cross(direction, side), angle);
    const knots = 1 + 0.22 * Math.sin(index * 2.3 + angle * 2);

    builder.addVertex({
      root: path.centers[index],
      open: scale(outward, lerp(limb.startRadius, limb.endRadius, along) * knots),
      closed: [0, 0, 0],
      normal: outward,
      birth: lerp(limb.startBirth, limb.endBirth, along),
      part: BranchPart.Bark,
      tint: 0,
    });
  };

  for (let index = 0; index < path.count; index++) {
    for (let side = 0; side < SIDES; side++) {
      const angle = (side * Math.PI * 2) / SIDES;
      const nextAngle = angle + (Math.PI * 2) / SIDES;
      addPoint(index, angle);
      addPoint(index, nextAngle);
      addPoint(index + 1, angle);
      addPoint(index, nextAngle);
      addPoint(index + 1, nextAngle);
      addPoint(index + 1, angle);
    }
  }
};

const addBlossom = (
  builder: BranchBuilder,
  { center, direction, birth }: LimbPoint,
  isTip: boolean,
  isTwig: boolean,
  random: Random,
) => {
  const angle = random() * 6;
  const up = normalize(
    add(scale(direction, isTip ? 0.8 : 0.25), [
      Math.cos(angle),
      0.35 + random() * 0.4,
      Math.sin(angle) + 0.55,
    ]),
  );
  const radius = (isTwig ? 0.13 : 0.17) + random() * 0.06;
  addFlower(
    builder,
    { root: add(center, up, 0.02), up, radius, birth: Math.min(0.98, birth + 0.04) },
    random,
  );
  return angle;
};

const addLeaf = (
  builder: BranchBuilder,
  { center, direction, birth }: LimbPoint,
  angle: number,
  random: Random,
) => {
  const outward = normalize([Math.cos(angle), 0.3, Math.sin(angle)]);
  addBlade(builder, {
    root: center,
    up: normalize(add(direction, outward, -0.4)),
    outward,
    length: 0.2 + random() * 0.1,
    width: 0.05,
    openAngle: 0.5,
    closedAngle: 1.3,
    cup: 0.6,
    birth: Math.min(0.98, birth + 0.05),
    part: BranchPart.Leaf,
  });
};

const growLimb = (
  builder: BranchBuilder,
  limb: Limb,
  random: Random,
  extraPlaces: FlowerPlace[],
) => {
  const { length, level, startBirth, endBirth } = limb;
  const path = tracePath(limb, random);
  addBark(builder, limb, path);

  const pointAt = (along: number): LimbPoint => {
    const index = Math.min(path.count, Math.round(along * path.count));
    return {
      center: path.centers[index],
      direction: path.directions[index],
      birth: lerp(startBirth, endBirth, along),
    };
  };

  if (level === 0) {
    [0.32, 0.44, 0.57, 0.7, 0.82, 0.91].forEach((along, index) => {
      const { center, direction, birth } = pointAt(along);
      const angle = index * 2.75 + 0.3;
      const shootLength = (1.3 - along * 0.8) * (0.8 + random() * 0.5);
      const shoot: Limb = {
        start: center,
        direction: add(scale(direction, 0.5), [Math.cos(angle) + 0.1, 0.22, Math.sin(angle) * 0.6]),
        length: shootLength,
        startRadius: 0.02,
        endRadius: 0.008,
        startBirth: birth,
        endBirth: Math.min(0.86, birth + shootLength * 0.38),
        level: 1,
      };
      growLimb(builder, shoot, random, extraPlaces);
    });
  }

  if (level === 1) {
    [0.45, 0.72].forEach((along) => {
      const { center, direction, birth } = pointAt(along);
      const angle = random() * 6;
      const twig: Limb = {
        start: center,
        direction: add(direction, [Math.cos(angle) * 0.8, 0.25, Math.sin(angle) * 0.8]),
        length: length * 0.38,
        startRadius: 0.01,
        endRadius: 0.005,
        startBirth: birth,
        endBirth: Math.min(0.9, birth + 0.1),
        level: 2,
      };
      growLimb(builder, twig, random, extraPlaces);
    });
  }

  FLOWER_PLACES[level].forEach((along) => {
    const place = pointAt(along);
    const angle = addBlossom(builder, place, along === 1, level === 2, random);
    if (random() < 0.6) addLeaf(builder, place, angle + 2, random);
  });
  EXTRA_FLOWER_PLACES[level].forEach((along) => extraPlaces.push({ ...pointAt(along), level }));
};

/** Гілка айви: колінчасте стебло, бруньки, квіти й листя */
export const createBranchGeometry = () => {
  const builder = createBranchBuilder();
  const extraPlaces: FlowerPlace[] = [];
  const stem: Limb = {
    start: [-0.1, -0.62, 0],
    direction: [0.16, 1, 0.02],
    length: 3.05,
    startRadius: 0.042,
    endRadius: 0.014,
    startBirth: 0,
    endBirth: 0.74,
    level: 0,
  };
  growLimb(builder, stem, createRandom(SEED), extraPlaces);

  // Окреме зерно, щоб додаткові квіти не зрушили решту гілки
  const extraRandom = createRandom(EXTRA_FLOWERS_SEED);
  builder.startExtraFlowers();
  extraPlaces.forEach((place) => addBlossom(builder, place, false, place.level === 2, extraRandom));

  const { roots, opens, closes, normals, traits, extras } = builder.getAttributes();
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(roots, 3));
  geometry.setAttribute('openOffset', new Float32BufferAttribute(opens, 3));
  geometry.setAttribute('closedOffset', new Float32BufferAttribute(closes, 3));
  geometry.setAttribute('normal', new Float32BufferAttribute(normals, 3));
  geometry.setAttribute('traits', new Float32BufferAttribute(traits, 3));
  geometry.setAttribute('extra', new Float32BufferAttribute(extras, 1));
  return geometry;
};
