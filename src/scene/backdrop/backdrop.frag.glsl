varying vec2 vUv;

uniform vec2 resolution;
uniform vec3 color;
uniform float heat;
uniform float shadowStrength;
// x, y — де ваза торкається столу, z — її розмір. Усе в пікселях знизу
uniform vec3 mainShadow;
uniform vec3 sideShadows[SIDE_SHADOW_COUNT];

vec3 paintField(vec2 pixel) {
  float height = pixel.y / resolution.y;
  float fromCenter = length(vec2((pixel.x - resolution.x * .5) / resolution.y, (height - .52) * .9));
  vec3 field = color * mix(1.02, .955, smoothstep(.15, 1.35, fromCenter));
  float table = (1. - smoothstep(.12, .34, height)) * smoothstep(0., .12, height);
  return field * mix(1., .965, table);
}

float gaussian(vec2 offset, vec2 size) {
  vec2 scaled = offset / size;
  return exp(-dot(scaled, scaled));
}

float castShadow(vec2 pixel, vec3 shadow, float strength) {
  vec2 offset = (pixel - shadow.xy) / shadow.z;
  vec2 stretched = offset - vec2(.42, .03);
  stretched.x -= stretched.y * 1.6;
  float contact = gaussian(offset, vec2(.439, .066)) * .62;
  float longShadow = gaussian(stretched, vec2(1.05, .183)) * .30;
  float ambient = gaussian(offset, vec2(1.5, .34)) * .16;
  return (1. - contact * strength) * (1. - longShadow * strength) * (1. - ambient * strength);
}

void main() {
  vec2 pixel = vUv * resolution;
  vec3 field = paintField(pixel);

  float lit = castShadow(pixel, mainShadow, shadowStrength * (1. - heat));
  for (int i = 0; i < SIDE_SHADOW_COUNT; i++) {
    if (sideShadows[i].z > 0.) lit *= castShadow(pixel, sideShadows[i], 1.);
  }
  vec3 shaded = field * mix(color * color, vec3(1.), .35) * .55;
  field = mix(shaded, field, lit);

  if (heat > .01) {
    vec2 offset = (pixel - mainShadow.xy) / mainShadow.z;
    vec2 aroundVase = offset - vec2(0., 1.1);
    field += vec3(1., .42, .10) * exp(-dot(aroundVase, aroundVase) * .34) * .42 * heat;
    field += vec3(1., .55, .2) * gaussian(offset, vec2(1.5, .20)) * .45 * heat * shadowStrength;
  }

  gl_FragColor = vec4(field + (hash(pixel) - .5) * .008, 1.);
}
