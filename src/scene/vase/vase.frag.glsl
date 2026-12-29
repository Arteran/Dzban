varying vec3 vSurface;
varying vec3 vNormalTurned;
varying vec2 vUv;
varying float vPiece;
varying float vLayer;

uniform sampler2D seamMap;
uniform bool hasSeams;
uniform bool isBroken;
uniform bool isInner;
uniform bool isFullyGlazed;
uniform bool isCracking;

uniform vec3 fieldColor;
uniform vec3 thinGlaze;
uniform vec3 thickGlaze;
uniform vec3 impact;
uniform float heat;
uniform float glazeLevel;
uniform float crackleAmount;
uniform float crackReach;
uniform float crackDarkness;
uniform float gold;
uniform float pixelScale;
uniform float shoulderHeight;
uniform float highlightBend;

const vec3 WARM_WHITE = vec3(1., .985, .96);
const vec3 CLAY = vec3(.66, .60, .52);
const vec3 GOLD = vec3(1., .52, .10);

// Шум навколо вази без шва там, де uv замикається
float wrappedNoise(vec2 frequency) {
  if (vUv.x < .75) return noise(vUv * frequency);
  float blend = smoothstep(.75, 1., vUv.x);
  return mix(noise(vUv * frequency), noise((vUv - vec2(1., 0.)) * frequency), blend);
}

float wrappedFractalNoise(vec2 frequency) {
  if (vUv.x < .75) return fractalNoise(vUv * frequency);
  float blend = smoothstep(.75, 1., vUv.x);
  return mix(fractalNoise(vUv * frequency), fractalNoise((vUv - vec2(1., 0.)) * frequency), blend);
}

float lampEdge(float angle, float center, float halfWidth, float softness) {
  return 1. - smoothstep(halfWidth - softness, halfWidth + softness, abs(angle - center));
}

float below(float edge, float softness, float value) {
  return 1. - smoothstep(edge, edge + softness, value);
}

// Студія навколо вази: велике вікно зліва й вузька лампа справа
vec3 studioLight(vec3 normal) {
  vec3 ray = reflect(vec3(0., 0., -1.), normal);
  float height = ray.y;
  float bend = highlightBend * below(shoulderHeight - .2, .4, vSurface.y);

  // На боках відблиск загинається вгорі разом із вазою, а на шийці тримається її обрису
  float angle = mix(2. * atan(normal.x, normal.z), atan(ray.x, ray.z), bend);
  // Плечі вази дивляться в темну стелю, тому відблиски там тануть
  float ceiling = smoothstep(.22 + .10 * bend, .61, normal.y);
  float visible = smoothstep(.22, .42, normal.z) * (1. - ceiling);

  vec3 light = fieldColor * fieldColor * mix(.55, 1.15, smoothstep(-.6, .5, height));
  float window = lampEdge(angle, -1.12, .40, .10) * smoothstep(-.42, -.18, height) * visible;
  float lamp = lampEdge(angle, 1.42, .13, .06) * smoothstep(-.5, -.2, height) * visible;
  light += WARM_WHITE * window * (9. + 4. * height);
  light += vec3(.92, .96, 1.) * lamp * 6.;
  return light;
}

vec3 glowingClay(float ripple, float facing) {
  float unevenness = wrappedFractalNoise(vec2(3.5, 2.6));
  float glow = clamp(.10 + unevenness * .80 - .26 * vSurface.y + .10 * ripple, 0., 1.);
  vec3 color = mix(vec3(.75, .055, .002), vec3(1.7, .42, .03), smoothstep(.12, .62, glow));
  color = mix(color, vec3(2.3, 1.02, .20), smoothstep(.62, 1.1, glow));
  return color * mix(1., .62, pow(1. - facing, 2.));
}

void main() {
  Cell cell = Cell(9., 0., texture2D(crackle, vUv));
  if (isBroken || isCracking) cell = findCell(vSurface, vUv);
  if (isBroken && abs(cell.index - vPiece) > .5) discard;
  if (vLayer > 0. && cell.edge > BREAK_DEPTH) discard;

  bool isSurface = vLayer <= 0. && !isInner;

  // Свіжі тріщини й золото в них
  float seamDistance = isCracking ? cell.edge : 9.;
  float impactDistance = distance(vSurface, impact);
  float roughDistance = impactDistance + .10 * noise(vUv * 30.);
  float reached = 1. - smoothstep(crackReach - .12, crackReach, roughDistance);
  float seamWidth = .017 + .010 * wrappedNoise(vec2(14., 9.));
  float seam = below(seamWidth, .008, seamDistance) * reached;
  float seamSlope = max(0., 1. - seamDistance / (seamWidth + .007));
  float bead = seamSlope * (2. - seamSlope) * gold * reached;

  // Золото з попередніх ударів
  float oldSeam = 0.;
  if (hasSeams) {
    float oldDistance = texture2D(seamMap, vUv).r * .5;
    float oldSlope = max(0., 1. - oldDistance / (seamWidth + .007));
    oldSeam = below(seamWidth, .008, oldDistance);
    bead = max(bead, oldSlope * (2. - oldSlope));
  }

  // Де лежить глазур: край біля денця нерівний, а під час стікання опускається весь рівень
  float ripple = wrappedNoise(vec2(4., 46.)) - .5;
  float wave = wrappedNoise(vec2(3., 17.)) - .5;
  float glazeEdge = -.985 + .045 * sin(vUv.x * 6.283 * 3. + 1.) + .05 * wrappedNoise(vec2(18., 1.));
  float glazed = isFullyGlazed ? 1. : smoothstep(glazeEdge - .006, glazeEdge + .006, vSurface.y);
  float drip = .16 * wrappedNoise(vec2(26., 1.)) * wrappedNoise(vec2(9., 2.));
  glazed *= 1. - smoothstep(-.012, .012, vUv.y - glazeLevel - drip);
  float glazeLip = isFullyGlazed ? 0. : exp(-pow((vSurface.y - glazeEdge - .03) / .035, 2.)) * glazed;

  vec3 normal = normalize(vNormalTurned);
  normal = normalize(normal + vec3(0., ripple * .030 + wave * .055, 0.) + vec3(wrappedNoise(vec2(9., 5.)) - .5, 0., 0.) * .03);
  if (!isBroken) {
    vec2 beadSlope = vec2(dFdx(bead), dFdy(bead)) * pixelScale * .013 * max(seam, oldSeam);
    beadSlope *= min(1., .8 / (length(beadSlope) + .0001));
    normal = normalize(normal - vec3(beadSlope, 0.));
  }

  float facing = max(normal.z, 0.);
  float key = max(dot(normal, normalize(vec3(-.68, .50, .54))) * .85 + .15, 0.);
  vec3 bounce = fieldColor * fieldColor * mix(.55, .75, normal.y * .5 + .5);
  vec3 light = bounce + WARM_WHITE * (key * key * 1.25 + .10);

  // Глазур темніша там, де вона тонка
  float clouds = wrappedFractalNoise(vec2(7., 5.));
  float thickness = .42 + .55 * (clouds - .5) + wave * .5 + smoothstep(.95, 1.24, vSurface.y) * .9
    - glazeLip * .9 - (1. - smoothstep(-.95, -.4, vSurface.y)) * .30;
  thickness = clamp(thickness, 0., 1.);
  vec3 glaze = mix(thinGlaze, thickGlaze, thickness * thickness);
  float speckles = smoothstep(.74, .96, noise(vUv * vec2(190., 75.))) * (isFullyGlazed ? .32 : .07);
  glaze *= 1. - speckles;
  float craze = (1. - smoothstep(.006, .020, cell.crackle.a))
    * smoothstep(0., .22, crackleAmount * 1.25 - wrappedNoise(vec2(7., 4.)) - .02) * glazed * .17;
  glaze = mix(glaze, thinGlaze * .25, craze * .75);

  vec3 clay = CLAY * (.86 + .24 * noise(vUv * vec2(260., 190.)) + .10 * ripple);
  float fresnel = .042 + .80 * pow(1. - facing, 5.);
  vec3 reflection = studioLight(normal);
  vec3 color = mix(clay * light * .95, glaze * light * 1.25 + reflection * fresnel * (1. - craze * .4), glazed);

  if (isInner) {
    float fingerMarks = 1. + .10 * sin(vSurface.y * 62. + clouds * 4.);
    color = clay * vec3(.94, .96, 1.) * (light * .72 + .02) * fingerMarks;
  }
  if (vLayer > 0.) {
    float grain = fractalNoise(vSurface.xy * 30. + vSurface.z * 22.);
    color = clay * 1.08 * (.88 + .24 * grain) * (light * .85 + .08);
  }

  if (isSurface) {
    vec3 shine = mix(vec3(dot(reflection, vec3(.33))), reflection, .35);
    float pouring = 4. * gold * (1. - gold);
    vec3 metal = GOLD * (shine * .21 + light * .40 + .04) + GOLD * GOLD * pouring * 1.1;
    color = mix(color, metal, max(seam * gold, oldSeam));
    color *= 1. - .35 * gold * reached * below(seamWidth + .008, .022, seamDistance) * (1. - seam);
  }

  if (isCracking) {
    float line = below(.004, .009, seamDistance);
    color = mix(color, vec3(.004, .006, .02), line * reached * crackDarkness);
    float spark = 1. - smoothstep(0., .20, abs(impactDistance - crackReach + .1));
    color += vec3(.7, .85, 1.) * line * crackDarkness * spark * step(.02, crackReach) * 1.4;
  }

  float redHot = smoothstep(.35, 1., heat);
  color = mix(color, glowingClay(wave, facing) + reflection * fresnel * .25, redHot);
  color += vec3(2.6, .62, .06) * craze * (1. - redHot) * smoothstep(0., .13, heat) * 1.4;

  if (!isBroken) {
    float footShade = mix(.38, 1., smoothstep(-1.27, -.85, vSurface.y));
    color *= mix(footShade, 1., redHot);
  }

  gl_FragColor = vec4(toneMap(color), 1.);
}
