varying vec2 vUv;

uniform sampler2D profile;
uniform float halfHeight;
uniform vec3 impact;

void main() {
  float radius = texture2D(profile, vec2(vUv.y, .5)).r;
  float angle = vUv.x * 6.2831853;
  vec3 surface = vec3(cos(angle) * radius, (vUv.y * 2. - 1.) * halfHeight, sin(angle) * radius);

  float edge = findCell(surface, vUv).edge;
  float reach = distance(surface, impact) + .10 * noise(vUv * 30.);
  gl_FragColor = vec4(vec3(min(edge * 2. + smoothstep(.76, .94, reach), 1.)), 1.);
}
