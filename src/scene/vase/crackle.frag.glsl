// Сітка дрібних тріщинок глазурі. RGB: шум, що викривляє шви, A: відстань до тріщинки
varying vec2 vUv;

vec3 hash3(vec3 point) {
  point = vec3(
    dot(point, vec3(127.1, 311.7, 74.7)),
    dot(point, vec3(269.5, 183.3, 246.1)),
    dot(point, vec3(113.5, 271.9, 124.6))
  );
  return fract(sin(point) * 43758.5453);
}

vec3 noise3(vec3 point) {
  vec3 cell = floor(point);
  vec3 local = fract(point);
  local = local * local * (3. - 2. * local);
  vec3 sum = vec3(0.);
  for (int corner = 0; corner < 8; corner++) {
    float index = float(corner);
    vec3 offset = vec3(mod(index, 2.), mod(floor(index / 2.), 2.), floor(index / 4.));
    vec3 weight = mix(1. - local, local, offset);
    sum += weight.x * weight.y * weight.z * hash3(cell + offset);
  }
  return sum;
}

float distanceToCrack(vec3 point) {
  vec3 cell = floor(point);
  vec3 local = fract(point);
  float nearest = 9.;
  float second = 9.;
  for (int x = -1; x < 2; x++) {
    for (int y = -1; y < 2; y++) {
      for (int z = -1; z < 2; z++) {
        vec3 offset = vec3(float(x), float(y), float(z));
        float current = length(offset + hash3(cell + offset) - local);
        if (current < nearest) {
          second = nearest;
          nearest = current;
        } else if (current < second) {
          second = current;
        }
      }
    }
  }
  return second - nearest;
}

void main() {
  float angle = vUv.x * 6.2831853;
  vec3 surface = vec3(cos(angle) * .8, (vUv.y * 2. - 1.) * 1.25, sin(angle) * .8);
  vec3 warp = noise3(surface * 3.6) * .68 + noise3(surface * 9.) * .27 + noise3(surface * 24.) * .05;
  vec3 point = surface + (noise3(surface * 5.) - .5) * .10;
  float large = distanceToCrack(point * 3.3);
  float small = distanceToCrack(point * 7.5 + 4.) * 1.55 + .028;
  gl_FragColor = vec4(warp, min(large, small));
}
