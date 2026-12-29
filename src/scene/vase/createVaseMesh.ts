import { DoubleSide, Group, Mesh, ShaderMaterial, type Texture } from 'three';
import { createPoseUniforms, updatePoseUniforms } from '@/scene/poseUniforms';
import cellsChunk from '@/scene/shaders/cells.glsl?raw';
import noiseChunk from '@/scene/shaders/noise.glsl?raw';
import projectChunk from '@/scene/shaders/project.glsl?raw';
import toneChunk from '@/scene/shaders/tone.glsl?raw';
import type { ScreenPose, Viewport } from '@/types/stage';
import type { Rgb } from '@/types/geometry';
import type { GlazeLayers, Vase } from '@/types/shop';
import { mixRgb } from '@/utils/color';
import { clamp } from '@/utils/math';
import { getShoulderHeight } from './profile';
import { SEED_COUNT, type CrackPattern, type Shards } from './shards';
import vaseFragment from './vase.frag.glsl?raw';
import vaseVertex from './vase.vert.glsl?raw';
import { createVaseGeometry } from './vaseGeometry';

/** Як глибоко від зламу видно товщину черепка */
const BREAK_DEPTH = 0.2;

const REFLECTED_WHITE: Rgb = [0.93, 0.94, 0.96];

/** Глазур вкриває всю вазу з запасом на патьоки */
export const FULL_GLAZE_LEVEL = 1.2;

export interface FreshCrack {
  pattern: CrackPattern;
  reach: number;
  darkness: number;
  gold: number;
}

export interface VaseLook {
  field: Rgb;
  glaze: GlazeLayers;
  glazeLevel: number;
  crackleAmount: number;
  heat: number;
  /** Розліт черепків: 0 — ваза ціла */
  spread: number;
  shards: Shards;
  crack: FreshCrack | null;
  hasSeams: boolean;
}

export const createVaseMesh = (vase: Vase, crackle: Texture, seamMap: Texture) => {
  const geometry = createVaseGeometry(vase);
  const uniforms = {
    ...createPoseUniforms(),
    crackle: { value: crackle },
    seamMap: { value: seamMap },
    seeds: { value: new Array<number>(SEED_COUNT * 3).fill(0) },
    moves: { value: new Array<number>(SEED_COUNT * 3).fill(0) },
    spins: { value: new Array<number>(SEED_COUNT).fill(0) },
    impact: { value: [0, 0, 0] },
    fieldColor: { value: [1, 1, 1] },
    thinGlaze: { value: vase.glaze.thin },
    thickGlaze: { value: vase.glaze.thick },
    isFullyGlazed: { value: vase.id !== 'wave' },
    isBroken: { value: false },
    isCracking: { value: false },
    hasSeams: { value: false },
    spread: { value: 0 },
    heat: { value: 0 },
    glazeLevel: { value: FULL_GLAZE_LEVEL },
    crackleAmount: { value: 0 },
    crackReach: { value: 0 },
    crackDarkness: { value: 0 },
    gold: { value: 0 },
    pixelScale: { value: 1 },
    shoulderHeight: { value: getShoulderHeight(vase) },
    highlightBend: { value: vase.highlightBend },
  };

  const createMaterial = (isInner: boolean) =>
    new ShaderMaterial({
      uniforms: { ...uniforms, isInner: { value: isInner } },
      defines: { SEED_COUNT, BREAK_DEPTH },
      vertexShader: projectChunk + vaseVertex,
      fragmentShader: noiseChunk + toneChunk + cellsChunk + vaseFragment,
      side: DoubleSide,
    });

  const outer = new Mesh(geometry.outer, createMaterial(false));
  const inner = new Mesh(geometry.inner, createMaterial(true));
  const group = new Group();
  group.add(outer, inner);
  group.children.forEach((mesh) => {
    mesh.frustumCulled = false;
  });

  const setLayer = (layer: number) => {
    outer.renderOrder = layer;
    inner.renderOrder = layer;
  };

  const update = (pose: ScreenPose, look: VaseLook, viewport: Viewport, time: number) => {
    const { field, shards, crack } = look;
    const isBroken = look.spread > 0.002;
    const pattern = crack && !isBroken ? crack.pattern : shards;
    const warmth = clamp((field[0] - field[2]) * 2);

    updatePoseUniforms(uniforms, pose, viewport);
    uniforms.pixelScale.value = pose.scale * viewport.pixelRatio;
    uniforms.fieldColor.value = mixRgb(field, REFLECTED_WHITE, 0.5 * warmth);
    uniforms.thinGlaze.value = look.glaze.thin;
    uniforms.thickGlaze.value = look.glaze.thick;
    uniforms.glazeLevel.value = look.glazeLevel;
    uniforms.crackleAmount.value = look.crackleAmount;
    uniforms.heat.value = look.heat;
    uniforms.hasSeams.value = look.hasSeams;

    uniforms.seeds.value = pattern.seeds.flat();
    uniforms.impact.value = pattern.impact;
    uniforms.isCracking.value = crack !== null && !isBroken;
    uniforms.crackReach.value = crack?.reach ?? 0;
    uniforms.crackDarkness.value = crack?.darkness ?? 0;
    uniforms.gold.value = crack && !isBroken ? crack.gold : 0;

    uniforms.isBroken.value = isBroken;
    uniforms.spread.value = look.spread;
    uniforms.moves.value = shards.moves.flat();
    uniforms.spins.value = shards.spins.map(
      (spin, index) => spin + Math.sin(time * 0.5 + index) * 0.1,
    );
    geometry.outer.instanceCount = isBroken ? geometry.outer.attributes.piece.count : 1;
    geometry.inner.instanceCount = isBroken ? geometry.inner.attributes.piece.count : 1;
  };

  const dispose = () => {
    geometry.outer.dispose();
    geometry.inner.dispose();
    outer.material.dispose();
    inner.material.dispose();
  };

  return { group, outer, setLayer, update, dispose };
};

export type VaseMesh = ReturnType<typeof createVaseMesh>;
