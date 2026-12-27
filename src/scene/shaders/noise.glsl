float hash(vec2 point) {
  point = fract(point * vec2(123.34, 456.21));
  point += dot(point, point + 45.32);
  return fract(point.x * point.y);
}

float noise(vec2 point) {
  vec2 cell = floor(point);
  vec2 local = fract(point);
  local = local * local * (3. - 2. * local);
  return mix(
    mix(hash(cell), hash(cell + vec2(1., 0.)), local.x),
    mix(hash(cell + vec2(0., 1.)), hash(cell + 1.), local.x),
    local.y
  );
}

float fractalNoise(vec2 point) {
  float amplitude = .5;
  float sum = 0.;
  for (int octave = 0; octave < 5; octave++) {
    sum += amplitude * noise(point);
    point = mat2(1.6, 1.2, -1.2, 1.6) * point;
    amplitude *= .5;
  }
  return sum;
}
