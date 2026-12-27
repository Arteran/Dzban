// Кожна ваза стоїть у власному центрі екрана, тому перспективу рахуємо від неї, а не від камери
uniform vec2 screenCenter;
uniform vec2 screenScale;
uniform float yaw;
uniform float pitch;

vec3 rotateY(vec3 point, float angle) {
  float s = sin(angle);
  float c = cos(angle);
  return vec3(c * point.x + s * point.z, point.y, -s * point.x + c * point.z);
}

vec3 rotateX(vec3 point, float angle) {
  float s = sin(angle);
  float c = cos(angle);
  return vec3(point.x, c * point.y - s * point.z, s * point.y + c * point.z);
}

vec3 turn(vec3 point) {
  return rotateX(rotateY(point, yaw), pitch);
}

vec4 projectToScreen(vec3 turned) {
  float depth = 1. - turned.z * .12;
  return vec4(screenCenter * depth + turned.xy * screenScale, -turned.z * .2 * depth, depth);
}
