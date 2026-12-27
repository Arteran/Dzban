vec3 toneMap(vec3 color) {
  color = color * (2.51 * color + .03) / (color * (2.43 * color + .59) + .14);
  return pow(clamp(color, 0., 1.), vec3(1. / 2.15));
}
