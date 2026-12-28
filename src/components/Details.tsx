import { useStage } from '../context/StageContext';
import { useGlaze, useSelectedVase, useShopStore } from '../store/useShopStore';
import { formatSeams } from '../utils/plural';
import HeightRuler from './HeightRuler';
import Button from './ui/Button';
import Reveal from './ui/Reveal';

export default function Details() {
  const stage = useStage();
  const vase = useSelectedVase();
  const { textColor } = useGlaze();
  const seamCount = useShopStore((state) => state.seamCount);
  const inverseColor = textColor === '#ffffff' ? '#210b07' : '#ffffff';

  return (
    <section
      className="h-[300lvh]"
      style={{ color: textColor }}
      aria-label="Золотий узір і розміри"
    >
      <HeightRuler />

      <Reveal
        range={[2.06, 2.2, 2.62, 2.78]}
        compactRange={[2.02, 2.1, 2.34, 2.42]}
        drift={0.9}
        className="z-40"
      >
        <div className="absolute bottom-[11%] left-page w-[270px] max-md:inset-x-5 max-md:bottom-6 max-md:w-auto">
          <div role="status">
            <h2 className="mb-3.5 text-[40px] leading-none font-medium tracking-[-0.045em]">
              {seamCount > 0 ? formatSeams(seamCount) : 'Вдарте її'}
            </h2>
            <p>
              {seamCount > 0
                ? 'Цей узір тепер лише ваш. Бийте ще або покрутіть вазу.'
                : 'Торкніться вази. Звідти розповзуться тріщини, і їх заллє золото.'}
            </p>
          </div>
          <Button
            onClick={() => stage?.strike()}
            className="mt-4.5"
            style={{ background: textColor, color: inverseColor }}
          >
            Вдарити
          </Button>
        </div>
      </Reveal>

      <Reveal
        range={[2.12, 2.26, 2.68, 2.84]}
        compactRange={[2.45, 2.53, 2.74, 2.86]}
        drift={0.9}
        className="z-40"
      >
        <dl className="absolute top-[11%] right-page w-[270px] max-md:inset-x-5 max-md:top-auto max-md:bottom-6 max-md:w-auto">
          {vase.facts.map(({ label, value }) => (
            <div
              key={label}
              className="flex items-baseline justify-between gap-5 border-t border-current py-3.25"
            >
              <dt>{label}</dt>
              <dd className="text-[30px] leading-none font-medium tracking-[-0.04em] whitespace-nowrap">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </section>
  );
}
