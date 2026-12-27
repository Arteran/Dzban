import { BufferGeometry, Float32BufferAttribute, Mesh, type ShaderMaterial } from 'three';

/** Один трикутник, що накриває весь екран: для шарів усередині спільної сцени */
export const createFullscreenMesh = (material: ShaderMaterial) => {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  geometry.setAttribute('uv', new Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));

  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  return mesh;
};
