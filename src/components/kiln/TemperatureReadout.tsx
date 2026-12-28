import { useRef } from 'react';
import { Reveal } from '@/components/ui/Reveal';
import { useSelectedVase } from '@/hooks/useSelectedVase';
import { useShownTemperature } from '@/hooks/useShownTemperature';
import { useStageFrame } from '@/hooks/useStageFrame';
import { getBellyHeight, getMaxRadius } from '@/scene/vase/profile';
import { useShopStore } from '@/store/useShopStore';
import { ramp } from '@/utils/math';

/** Ширина напису «1200°» відносно розміру шрифту */
const TEXT_WIDTH = 2.65;

export function TemperatureReadout() {
  const ref = useRef<HTMLElement>(null);
  const vase = useSelectedVase();
  const firedTemperature = useShopStore((state) => state.firedTemperature);
  const getShownTemperature = useShownTemperature();
  const isFired = firedTemperature !== null;

  useStageFrame((frame) => {
    if (!ref.current || frame.progress < 0.8 || frame.progress > 1.65) return;
    const { x, y, scale } = frame.vase;
    const { style } = ref.current;
    const byWidth = (getMaxRadius(vase) * 2 * scale * 0.8) / TEXT_WIDTH;
    const byHeight = vase.halfHeight * scale * 0.72;

    ref.current.textContent = `${firedTemperature ?? getShownTemperature(frame)}°`;
    style.left = `${x}px`;
    style.top = `${y - getBellyHeight(vase) * scale}px`;
    style.fontSize = `${Math.min(byWidth, byHeight)}px`;
    style.opacity = String(isFired ? 1 - ramp(frame.coolingTime, 1.1, 1.8) : 1);
  });

  return (
    <Reveal range={[0.84, 0.97, 1.5, 1.62]} className="z-30">
      <b
        ref={ref}
        aria-hidden="true"
        className="absolute -translate-x-[46%] -translate-y-1/2 leading-none font-semibold tracking-[-0.07em] whitespace-nowrap text-[#2a0d06] tabular-nums"
      />
    </Reveal>
  );
}
