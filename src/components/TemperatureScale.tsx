import { useRef } from 'react';
import {
  getToneName,
  GLAZE_TONES,
  MAX_TEMPERATURE,
  MELTING_TEMPERATURE,
  ROOM_TEMPERATURE,
} from '../data/glazes';
import { useShownTemperature } from '../hooks/useShownTemperature';
import { useStageFrame } from '../hooks/useStageFrame';
import { useShopStore } from '../store/useShopStore';
import { clamp, lerp } from '../utils/math';

/** Частка шкали, де глина ще сира */
const RAW_PART = 0.14;

const COLOR_STOPS = [
  `#8d867c 0% ${RAW_PART * 100}%`,
  ...GLAZE_TONES.map(({ color }, index) => {
    const position = lerp(RAW_PART, 1, index / (GLAZE_TONES.length - 1));
    return `${color} ${(position * 100).toFixed(1)}%`;
  }),
].join(', ');

const getScalePosition = (temperature: number) =>
  temperature < MELTING_TEMPERATURE
    ? clamp((temperature - ROOM_TEMPERATURE) / (MELTING_TEMPERATURE - ROOM_TEMPERATURE)) * RAW_PART
    : lerp(
        RAW_PART,
        1,
        clamp((temperature - MELTING_TEMPERATURE) / (MAX_TEMPERATURE - MELTING_TEMPERATURE)),
      );

export default function TemperatureScale() {
  const barRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLSpanElement>(null);
  const firedTemperature = useShopStore((state) => state.firedTemperature);
  const getShownTemperature = useShownTemperature();

  useStageFrame((frame) => {
    const temperature = firedTemperature ?? getShownTemperature(frame);
    barRef.current?.style.setProperty('--level', `${getScalePosition(temperature) * 100}%`);
    if (nameRef.current) nameRef.current.textContent = getToneName(temperature);
  });

  return (
    <div
      aria-hidden="true"
      className="absolute top-[8%] right-page flex flex-col items-center gap-2.5 text-[15px] font-medium [--direction:to_top] max-md:inset-x-5 max-md:top-auto max-md:bottom-23 max-md:flex-row-reverse max-md:[--direction:to_right]"
    >
      <span>{MAX_TEMPERATURE}°</span>
      <div
        ref={barRef}
        className="relative h-[min(50vh,400px)] w-3.5 rounded-full shadow-[0_0_0_1.5px_currentColor] max-md:h-3.5 max-md:w-auto max-md:flex-1"
        style={{ background: `linear-gradient(var(--direction), ${COLOR_STOPS})` }}
      >
        <div className="absolute -right-1.25 bottom-(--level) -left-2.25 h-0.75 translate-y-1/2 rounded-sm bg-current max-md:-inset-y-1.5 max-md:right-auto max-md:left-(--level) max-md:h-auto max-md:w-0.75 max-md:-translate-x-1/2 max-md:translate-y-0">
          <span
            ref={nameRef}
            className="absolute top-1/2 right-[calc(100%+10px)] -translate-y-1/2 text-[24px] tracking-[-0.03em] whitespace-nowrap max-md:hidden"
          />
        </div>
      </div>
      <span>{ROOM_TEMPERATURE}°</span>
    </div>
  );
}
