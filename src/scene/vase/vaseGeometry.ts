import { InstancedBufferAttribute, InstancedBufferGeometry, Float32BufferAttribute } from 'three';
import type { Vase } from '../../types/shop';
import { clamp } from '../../utils/math';
import { sampleProfile } from './profile';
import { SEED_COUNT } from './shards';

const SEGMENTS = 112;
const ROWS = 72;
const WALL = 0.058;
const FOOT = 0.025;
const EDGE_LAYERS = 5;

interface Contour {
  points: [radius: number, height: number][];
  innerStart: number;
}

const buildContour = ({ halfHeight, profile }: Vase): Contour => {
  const radiusAt = (row: number) => sampleProfile(profile, row / ROWS);
  const heightAt = (row: number) => -halfHeight + FOOT + ((2 * halfHeight - FOOT) * row) / ROWS;
  const points: Contour['points'] = [
    [0, -halfHeight],
    [radiusAt(0) * 0.94, -halfHeight],
  ];

  for (let row = 0; row <= ROWS; row++) points.push([radiusAt(row), heightAt(row)]);

  for (let step = 1; step <= 5; step++) {
    const angle = (step / 6) * Math.PI;
    points.push([
      radiusAt(ROWS) - WALL / 2 + (Math.cos(angle) * WALL) / 2,
      halfHeight + (Math.sin(angle) * WALL) / 2,
    ]);
  }
  const innerStart = points.length - 1;

  for (let row = ROWS; row >= 3; row--) points.push([radiusAt(row) - WALL, heightAt(row)]);
  points.push([0, -halfHeight + 0.13]);

  return { points, innerStart };
};

const buildSurface = (vase: Vase, { points }: Contour, start: number, end: number) => {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let row = start; row <= end; row++) {
    const [radius, height] = points[row];
    const previous = points[Math.max(0, row - 1)];
    const next = points[Math.min(points.length - 1, row + 1)];
    const radiusChange = next[0] - previous[0];
    const heightChange = next[1] - previous[1];
    const length = Math.hypot(radiusChange, heightChange) || 1;

    for (let segment = 0; segment <= SEGMENTS; segment++) {
      const angle = (segment / SEGMENTS) * Math.PI * 2;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      positions.push(radius * cos, height, radius * sin);
      normals.push(
        (heightChange / length) * cos,
        -radiusChange / length,
        (heightChange / length) * sin,
      );
      uvs.push(segment / SEGMENTS, clamp((height / vase.halfHeight + 1) / 2));
    }
  }

  for (let row = 0; row < end - start; row++) {
    for (let segment = 0; segment < SEGMENTS; segment++) {
      const current = row * (SEGMENTS + 1) + segment;
      const above = current + SEGMENTS + 1;
      indices.push(current, above, current + 1, current + 1, above, above + 1);
    }
  }

  return { positions, normals, uvs, indices };
};

/** Один екземпляр — ціла ваза. Коли вона розбита, кожен черепок малюється окремим екземпляром */
const createInstancedGeometry = (
  surface: ReturnType<typeof buildSurface>,
  layerDepths: number[],
) => {
  const geometry = new InstancedBufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(surface.positions, 3));
  geometry.setAttribute('normal', new Float32BufferAttribute(surface.normals, 3));
  geometry.setAttribute('uv', new Float32BufferAttribute(surface.uvs, 2));
  geometry.setIndex(surface.indices);

  const pieces: number[] = [];
  const layers: number[] = [];
  for (let piece = 0; piece < SEED_COUNT; piece++) {
    layerDepths.forEach((depth) => {
      pieces.push(piece);
      layers.push(depth);
    });
  }
  geometry.setAttribute('piece', new InstancedBufferAttribute(new Float32Array(pieces), 1));
  geometry.setAttribute('layer', new InstancedBufferAttribute(new Float32Array(layers), 1));

  return geometry;
};

export const createVaseGeometry = (vase: Vase) => {
  const contour = buildContour(vase);
  const edgeDepths = Array.from(
    { length: EDGE_LAYERS },
    (_, index) => (WALL * (index + 1)) / (EDGE_LAYERS + 1),
  );
  const outer = buildSurface(vase, contour, 0, contour.innerStart);
  const inner = buildSurface(vase, contour, contour.innerStart, contour.points.length - 1);

  return {
    outer: createInstancedGeometry(outer, [0, ...edgeDepths]),
    inner: createInstancedGeometry(inner, [0]),
  };
};
