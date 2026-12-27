varying float vOpacity;

void main() {
  float fromCenter = length(gl_PointCoord - .5) * 2.;
  float glow = exp(-fromCenter * fromCenter * 5.) * max(vOpacity, 0.);
  gl_FragColor = vec4(vec3(1., .52, .16) * glow + vec3(.9, .7, .4) * glow * glow, glow * .25);
}
