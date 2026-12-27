attribute float piece;
attribute float layer;

uniform vec3 seeds[SEED_COUNT];
uniform vec3 moves[SEED_COUNT];
uniform float spins[SEED_COUNT];
uniform float spread;
uniform bool isBroken;

varying vec3 vSurface;
varying vec3 vNormalTurned;
varying vec2 vUv;
varying float vPiece;
varying float vLayer;

void main() {
  vec3 point = position;
  vec3 direction = normal;
  float radius = length(position.xz);

  // Шари під глазур'ю показують товщину черепка на зламі
  point.xz *= max(0., 1. - layer / max(radius, .001));

  if (isBroken) {
    int index = int(piece + .5);
    float angle = spins[index] * spread;
    point = seeds[index] + rotateX(rotateY(point - seeds[index], angle), angle * .6) + moves[index] * spread;
    direction = rotateX(rotateY(direction, angle), angle * .6);
  }

  vSurface = position;
  vNormalTurned = turn(direction);
  vUv = uv;
  vPiece = piece;
  vLayer = layer;
  gl_Position = projectToScreen(turn(point));
}
