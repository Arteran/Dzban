import { useRef } from 'react';
import { useStage } from '../context/StageContext';
import { useHoldToFire } from '../hooks/useHoldToFire';
import { useStageFrame } from '../hooks/useStageFrame';
import { useGlaze, useShopStore } from '../store/useShopStore';
import type { KilnStatus } from '../types/shop';
import TemperatureReadout from './TemperatureReadout';
import TemperatureScale from './TemperatureScale';
import Button from './ui/Button';
import Reveal, { type RevealRange } from './ui/Reveal';

const HINTS: Record<KilnStatus, { title: string; text: string }> = {
  idle: {
    title: 'Запечіть її самі',
    text: 'Тримайте кнопку. Колір глазурі залежить від жару, на якому ви її відпустите.',
  },
  heating: {
    title: 'Ще трохи',
    text: 'Відпустіть, коли шкала дійде до вашого кольору.',
  },
  tooCold: {
    title: 'Зарано',
    text: 'Глазур плавиться від 600°. Потримайте довше.',
  },
  fired: {
    title: '',
    text: 'Такий відтінок буває лише на цій температурі. Гортайте далі, її ще треба вдарити.',
  },
};

const RANGE: RevealRange = [0.88, 0.99, 1.34, 1.44];
/** Після випалу підписи лишаються довше: сама ваза вже не розжариться */
const FIRED_RANGE: RevealRange = [0.88, 0.99, 1.68, 1.78];

export default function Kiln() {
  const sectionRef = useRef<HTMLElement>(null);
  const stage = useStage();
  const status = useShopStore((state) => state.kilnStatus);
  const glaze = useGlaze();
  const holdHandlers = useHoldToFire();
  const isFired = status === 'fired';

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
        <div
          role="status"
          className="absolute top-[8%] left-page w-[290px] max-md:inset-x-5 max-md:top-auto max-md:bottom-36 max-md:w-auto max-md:text-center"
        >
          <h2 className="mb-3.5 text-[40px] leading-none font-medium tracking-[-0.045em] max-md:mb-2 max-md:text-[32px]">
            {isFired ? `${glaze.name}, ${glaze.temperature}°` : HINTS[status].title}
          </h2>
          <p>{HINTS[status].text}</p>
        </div>

        <TemperatureScale />

        <div className="absolute inset-x-0 bottom-5.5 flex justify-center gap-2.5">
          <Button
            {...holdHandlers}
            className="touch-none bg-(--kiln-text) text-(--kiln-inverse) select-none [-webkit-touch-callout:none]"
          >
            {status === 'heating' && 'Відпустіть на своєму кольорі'}
            {isFired && 'Запекти ще раз'}
            {!isFired && status !== 'heating' && 'Тримайте, щоб запекти'}
          </Button>
          {isFired && (
            <Button variant="outline" onClick={() => stage?.scrollToScene('details', 0.36)}>
              Далі
            </Button>
          )}
        </div>
      </Reveal>
    </section>
  );
}
