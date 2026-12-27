// Черепки: кожна точка поверхні належить найближчому зерну
uniform sampler2D crackle;
uniform vec3 seeds[SEED_COUNT];

struct Cell {
  float edge;
  float index;
  vec4 crackle;
};

Cell findCell(vec3 point, vec2 surfaceUv) {
  vec4 texel = texture2D(crackle, surfaceUv);
  vec3 warped = point + (texel.xyz - .5) * .34;
  float nearest = 9.;
  float second = 9.;
  float index = 0.;
  for (int i = 0; i < SEED_COUNT; i++) {
    float distanceToSeed = distance(warped, seeds[i]);
    if (distanceToSeed < nearest) {
      second = nearest;
      nearest = distanceToSeed;
      index = float(i);
    } else if (distanceToSeed < second) {
      second = distanceToSeed;
    }
  }
  return Cell(second - nearest, index, texel);
}
