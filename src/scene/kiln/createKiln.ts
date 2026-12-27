import { MAX_TEMPERATURE, MELTING_TEMPERATURE, ROOM_TEMPERATURE } from '../../data/glazes';
import { clamp, lerp } from '../../utils/math';
import { reducedMotion } from '../../utils/motion';

// Градусів за секунду. До плавлення кольору ще немає, тож цей шлях проходимо швидко
const WARMING_SPEED = 1150;
const MELTING_SPEED = 185;
const COOLING_SPEED = 900;

const getGlowAt = (temperature: number) =>
  temperature < 150
    ? ((temperature - ROOM_TEMPERATURE) / 130) * 0.35
    : 0.35 + 0.65 * clamp((temperature - 150) / 650);

export const createKiln = () => {
  let temperature = ROOM_TEMPERATURE;
  let glow = 0;
  let coolingTime = 0;
  let isHeating = false;

  return {
    getTemperature: () => temperature,
    getGlow: () => glow,
    getCoolingTime: () => coolingTime,
    isHeating: () => isHeating,

    start: (isVaseFired: boolean) => {
      isHeating = true;
      coolingTime = 0;
      if (isVaseFired) temperature = ROOM_TEMPERATURE;
    },
    stop: () => {
      isHeating = false;
      coolingTime = 0;
      if (temperature >= MELTING_TEMPERATURE) glow = Math.max(glow, 0.9);
      return Math.round(temperature);
    },
    reset: () => {
      isHeating = false;
      temperature = ROOM_TEMPERATURE;
      glow = 0;
      coolingTime = 0;
    },

    update: (deltaTime: number, firedTemperature: number | null, isInView: boolean) => {
      if (firedTemperature !== null) {
        temperature = firedTemperature;
        coolingTime += reducedMotion.matches ? deltaTime * 4 : deltaTime;
        if (coolingTime > 0.5) glow = Math.max(0, glow - deltaTime * (isInView ? 0.3 : 0.9));
        return;
      }
      if (isHeating) {
        const speed = temperature < MELTING_TEMPERATURE ? WARMING_SPEED : MELTING_SPEED;
        temperature = Math.min(MAX_TEMPERATURE, temperature + deltaTime * speed);
      } else {
        temperature = Math.max(ROOM_TEMPERATURE, temperature - deltaTime * COOLING_SPEED);
      }
      glow = lerp(glow, getGlowAt(temperature), Math.min(1, deltaTime * 7));
    },
  };
};
