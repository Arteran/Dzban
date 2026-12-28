import { ShaderMaterial, Vector2, WebGLRenderer } from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import fullscreenVertex from '@/scene/shaders/fullscreen.vert.glsl?raw';
import noiseChunk from '@/scene/shaders/noise.glsl?raw';
import type { Viewport } from '@/types/stage';
import type { Rgb, Vec3 } from '@/types/geometry';
import backdropFragment from './backdrop.frag.glsl?raw';

const SIDE_SHADOW_COUNT = 3;

export interface GroundShadow {
  x: number;
  y: number;
  size: number;
}

export interface BackdropLook {
  color: Rgb;
  heat: number;
  shadowStrength: number;
  mainShadow: GroundShadow;
  sideShadows: GroundShadow[];
}

/** Кольорове тло з тінями. Окреме полотно, бо велика назва стоїть між ним і вазою */
export const createBackdrop = (canvas: HTMLCanvasElement) => {
  const renderer = new WebGLRenderer({ canvas, depth: false });
  const uniforms = {
    resolution: { value: new Vector2(1, 1) },
    color: { value: [1, 1, 1] },
    heat: { value: 0 },
    shadowStrength: { value: 1 },
    mainShadow: { value: [0, 0, 1] },
    sideShadows: { value: new Array<number>(SIDE_SHADOW_COUNT * 3).fill(0) },
  };
  const material = new ShaderMaterial({
    uniforms,
    defines: { SIDE_SHADOW_COUNT },
    vertexShader: fullscreenVertex,
    fragmentShader: noiseChunk + backdropFragment,
    depthTest: false,
  });
  const quad = new FullScreenQuad(material);

  const resize = ({ width, height, pixelRatio }: Viewport) => {
    renderer.setPixelRatio(Math.min(1, pixelRatio));
    renderer.setSize(width, height);
  };

  const render = (look: BackdropLook, viewport: Viewport) => {
    const ratio = renderer.getPixelRatio();
    const toShader = ({ x, y, size }: GroundShadow): Vec3 => [
      x * ratio,
      (viewport.height - y) * ratio,
      size * ratio,
    ];

    renderer.getDrawingBufferSize(uniforms.resolution.value);
    uniforms.color.value = look.color;
    uniforms.heat.value = look.heat;
    uniforms.shadowStrength.value = look.shadowStrength;
    uniforms.mainShadow.value = toShader(look.mainShadow);
    uniforms.sideShadows.value = Array.from({ length: SIDE_SHADOW_COUNT }, (_, index) =>
      look.sideShadows[index] ? toShader(look.sideShadows[index]) : [0, 0, 0],
    ).flat();
    quad.render(renderer);
  };

  const dispose = () => {
    quad.dispose();
    material.dispose();
    renderer.resetState();
    renderer.dispose();
  };

  return { resize, render, dispose };
};
