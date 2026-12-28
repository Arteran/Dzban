import { useRef } from 'react';
import { Reveal, type RevealRange } from '@/components/ui/Reveal';
import { useStageFrame } from '@/hooks/useStageFrame';
import { useShopStore } from '@/store/useShopStore';
import { KilnActions } from './KilnActions';
import { KilnHint } from './KilnHint';
import { TemperatureReadout } from './TemperatureReadout';
import { TemperatureScale } from './TemperatureScale';

const RANGE: RevealRange = [0.88, 0.99, 1.34, 1.44];
/** Після випалу підписи лишаються довше: сама ваза вже не розжариться */
const FIRED_RANGE: RevealRange = [0.88, 0.99, 1.68, 1.78];

export function KilnSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const isFired = useShopStore((state) => state.kilnStatus === 'fired');

  useStageFrame(({ isFieldDark }) => {
    sectionRef.current?.style.setProperty('--kiln-text', isFieldDark ? '#ffffff' : '#160a06');
    sectionRef.current?.style.setProperty('--kiln-inverse', isFieldDark ? '#210b07' : '#ffffff');
  });

  return (
    <section
      ref={sectionRef}
      className="h-[230lvh] text-(--kiln-text)"
      aria-label="Піч: температура й колір"
    >
      <TemperatureReadout />

      <Reveal range={isFired ? FIRED_RANGE : RANGE} className="z-40">
        <KilnHint />
        <TemperatureScale />
        <KilnActions />
      </Reveal>
    </section>
  );
}
