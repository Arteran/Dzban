attribute vec3 openOffset;
attribute vec3 closedOffset;
// Мить появи, частина гілки, відтінок
attribute vec3 traits;
attribute float extra;

uniform vec3 neck;
uniform float growth;
uniform float bloom;
uniform float lushness;
uniform float time;

varying vec3 vNormal;
varying vec3 vTraits;
varying float vOpening;

void main() {
  float phase = fract(traits.x * 7.31 + position.x * 3.7 + position.z * 2.1);
  float awakening = mix(bloom, lushness, extra);
  float opening = traits.y > .5 ? smoothstep(phase * .55, phase * .55 + .45, awakening) : 1.;
  float grown = smoothstep(traits.x, traits.x + .14, growth);
  // Додаткові бруньки до замовлення сховані зовсім
  grown *= mix(1., smoothstep(phase * .4, phase * .4 + .3, lushness), extra);

  vec3 offset = traits.y < .5 ? openOffset : mix(closedOffset, openOffset, opening);
  vec3 point = position + offset * grown;
  float height = max(position.y, 0.);
  point.x += height * height * .012 * sin(time * .9 + position.y);
  point.z += height * height * .010 * sin(time * .7 + position.x * 2.);

  vNormal = turn(normal);
  vTraits = traits;
  vOpening = opening;
  gl_Position = projectToScreen(turn(point + neck));
}
