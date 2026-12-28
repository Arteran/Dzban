varying vec2 vUv;

uniform float aspect;
uniform float amount;
uniform float opacity;
uniform float seed;
uniform float time;
uniform vec3 color;

const float DRIP_COUNT = 13.;
const float STEP = .0022;
// Далі від краю тіні вже не видно
const float SHADOW_REACH = .14;
const float ROUNDING = .030;

float blend(float a, float b, float softness) {
  float mixing = clamp(.5 + .5 * (b - a) / softness, 0., 1.);
  return mix(b, a, mixing) - softness * mixing * (1. - mixing);
}

// Відстань до краю глазурі: завіса зверху й тринадцять важких крапель
float distanceToGlaze(vec2 point) {
  float curtain = amount * 1.62 - .42;
  float nearest = point.y - curtain - .05 * sin(point.x * 3.1 + seed) - .03 * sin(point.x * 7.3 + seed * 2.);
  float spacing = max(aspect, .8) / DRIP_COUNT;
  float closest = floor(point.x / spacing);
  // Далекі краплі сюди не дістають, тож рахуємо лише сусідні
  for (float i = max(closest - 2., 0.); i <= min(closest + 2., DRIP_COUNT - 1.); i++) {
    float random = hash(vec2(i, seed));
    float weight = hash(vec2(seed, i + 3.));
    float x = (i + .5 + (random - .5) * .8) * spacing;
    float width = .012 + .036 * weight * weight;
    float tip = curtain + (.06 + .50 * random * random) * smoothstep(0., .55, amount) + .012 * sin(time * .7 + i);
    float neck = width * (.62 + .38 * smoothstep(tip - .16, tip, point.y));
    float drip = length(vec2(point.x - x, max(point.y - tip, 0.))) - neck;
    nearest = blend(nearest, drip * .9, .055);
  }
  return nearest;
}

void main() {
  vec2 point = vec2(vUv.x * aspect, 1. - vUv.y);
  float edge = distanceToGlaze(point);
  if (edge > SHADOW_REACH) discard;

  float fromCenter = length(vec2((vUv.x - .5) * aspect, (vUv.y - .52) * .9));
  float table = (1. - smoothstep(.12, .34, vUv.y)) * smoothstep(0., .12, vUv.y);
  vec3 flatColor = color * mix(1.02, .955, smoothstep(.15, 1.35, fromCenter)) * mix(1., .965, table);

  // Об'єм: край заокруглений, далі поверхня рівна
  vec2 slope = vec2(0.);
  if (edge > -ROUNDING) {
    slope = vec2(
      distanceToGlaze(point + vec2(STEP, 0.)) - edge,
      distanceToGlaze(point + vec2(0., STEP)) - edge
    ) / STEP;
  }
  float inside = clamp(-edge / ROUNDING, 0., 1.);
  float curve = (1. - inside * inside) * 1.5;
  vec3 normal = normalize(vec3(slope.x * curve, -slope.y * curve, 1.));
  vec3 lamp = normalize(vec3(-.55, .62, .62));
  float window = smoothstep(.955, .985, dot(normal, normalize(vec3(-.62, .02, .78)))) * step(inside, .995);
  float rim = smoothstep(.90, .99, dot(normal, normalize(vec3(.72, -.30, .62))));

  vec3 glaze = flatColor * (1. + .55 * max(dot(normal, lamp) - lamp.z, -.42));
  glaze += vec3(1., .985, .96) * window * .72 * (1. - .6 * inside);
  glaze += mix(vec3(1.), color, .45) * rim * .26;

  float coverage = 1. - smoothstep(-STEP * .7, STEP * .7, edge);
  float shadow = 0.;
  if (coverage < 1.) {
    shadow = .30 * exp(-max(distanceToGlaze(point - vec2(.012, .020)), 0.) * 46.) * (1. - coverage);
  }
  gl_FragColor = vec4(glaze * coverage, coverage + shadow) * opacity;
}
