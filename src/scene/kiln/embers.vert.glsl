attribute vec4 random;

uniform vec2 screenCenter;
uniform vec2 screenScale;
uniform float time;
uniform float size;
uniform float heat;

varying float vOpacity;

void main() {
  float life = fract(random.z + time * (.06 + .13 * random.w));
  float drift = .16 * sin(time * (1. + random.y) + random.w * 30.) * (.3 + life);
  vec2 offset = vec2((random.x - .5) * 2.1 + drift, -1.25 + life * 4.4);
  float flicker = .45 + .55 * sin(time * 7. * random.w + random.x * 40.);

  vOpacity = heat * smoothstep(0., .12, life) * (1. - smoothstep(.35, 1., life)) * flicker;
  gl_Position = vec4(screenCenter + offset * screenScale, 0., 1.);
  gl_PointSize = size * (.25 + random.y * random.y * .9) * (1. - .6 * life);
}
