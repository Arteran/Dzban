varying vec3 vNormal;
varying vec3 vTraits;
varying float vOpening;

uniform vec3 fieldColor;

const vec3 BARK = vec3(.085, .040, .026);
const vec3 STAMEN = vec3(.95, .52, .08);

vec3 getPetalColor(float along) {
  vec3 color = mix(vec3(.80, .16, .20), vec3(.86, .76, .70), smoothstep(-.05, .62, along + vOpening * .12));
  return color * (.86 + .14 * sin(along * 3.));
}

vec3 getLeafColor(float along) {
  return mix(vec3(.10, .22, .05), vec3(.24, .40, .10), along);
}

void main() {
  bool isBark = vTraits.y < .5;
  vec3 normal = normalize(vNormal);
  if (!isBark && !gl_FrontFacing) normal = -normal;

  vec3 lamp = normalize(vec3(-.68, .50, .54));
  float facing = dot(normal, lamp);
  float lit = max(facing * .8 + .2, 0.);
  vec3 bounce = mix(fieldColor * fieldColor, vec3(.42), .6);
  vec3 light = bounce * mix(.40, .62, normal.y * .5 + .5) + vec3(1., .985, .96) * (lit * lit * 1.30 + .12);

  vec3 color;
  if (isBark) {
    float shine = pow(max(dot(normal, normalize(lamp + vec3(0., 0., 1.))), 0.), 24.) * .10;
    color = BARK * light + shine;
  } else {
    vec3 albedo = STAMEN;
    if (vTraits.y < 1.5) albedo = getPetalColor(vTraits.z);
    if (vTraits.y > 2.5) albedo = getLeafColor(vTraits.z);
    // Тонкі пелюстки просвічують, коли світло позаду
    color = albedo * (light * .86 + vec3(1., .90, .84) * (.06 + .26 * max(-facing, 0.)));
  }

  color = color * (2.51 * color + .03) / (color * (2.43 * color + .59) + .14);
  gl_FragColor = vec4(pow(clamp(color, 0., 1.), vec3(1. / 2.15)), 1.);
}
