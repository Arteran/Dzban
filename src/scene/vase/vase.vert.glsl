attribute float piece;
attribute float layer;

uniform vec3 seeds[SEED_COUNT];
uniform vec3 moves[SEED_COUNT];
uniform float spins[SEED_COUNT];
uniform float spread;
uniform bool isBroken;
uniform sampler2D crackle;

// З запасом на розмір трикутника: межу черепка точно обрізає фрагментний шейдер
const float PIECE_MARGIN = .25;

varying vec3 vSurface;
varying vec3 vNormalTurned;
varying vec2 vUv;
varying float vPiece;
varying float vLayer;

// Чужі черепки не потрібні зовсім, а шари товщини видно лише біля зламу
bool isHidden(int index) {
  vec3 warped = position + (texture2D(crackle, uv).xyz - .5) * .34;
  float nearestOther = 9.;
  for (int i = 0; i < SEED_COUNT; i++) {
    if (i != index) nearestOther = min(nearestOther, distance(warped, seeds[i]));
  }
  float edge = nearestOther - distance(warped, seeds[index]);
  return edge < -PIECE_MARGIN || (layer > 0. && edge > BREAK_DEPTH + PIECE_MARGIN);
}

void main() {
  vec3 point = position;
  vec3 direction = normal;
  float radius = length(position.xz);

  // Шари під глазур'ю показують товщину черепка на зламі
  point.xz *= max(0., 1. - layer / max(radius, .001));

  if (isBroken) {
    int index = int(piece + .5);
    // Зайве стягуємо в точку, щоб відеокарта її не малювала
    if (isHidden(index)) point = seeds[index];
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
