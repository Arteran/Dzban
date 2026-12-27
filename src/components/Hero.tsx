import { useStage } from '../context/StageContext';
import { useSelectedVase } from '../store/useShopStore';
import Button from './ui/Button';
import Reveal from './ui/Reveal';
import VaseNames from './VaseNames';
import VasePicker from './VasePicker';

export default function Hero() {
  const stage = useStage();
  const vase = useSelectedVase();

  return (
    <section className="h-[150lvh]" aria-label="Вибір вази">
      <Reveal range={[-1, -0.5, 0.2, 0.5]} className="z-10">
        <VaseNames />
      </Reveal>

      <Reveal range={[-1, -0.5, 0.12, 0.4]} className="z-40">
        <div
          className="flex h-full flex-col justify-between p-page"
          style={{ color: vase.textColor }}
        >
          <h1 className="text-[26px] leading-none font-medium tracking-[-0.04em]">Дзбан</h1>

          <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-6 max-md:grid-cols-1 max-md:justify-items-center max-md:gap-3 max-md:text-center">
            <p className="max-w-[270px]">{vase.description}</p>
            <VasePicker />
            <div className="flex items-center justify-end gap-5.5 max-md:w-full max-md:justify-between">
              <b className="text-[26px] font-medium tracking-[-0.03em] whitespace-nowrap">
                {vase.price}
              </b>
              <Button
                onClick={() => stage?.scrollToScene('kiln', 0.12)}
                style={{ background: vase.buttonColor, color: vase.buttonTextColor }}
              >
                Запекти свою
              </Button>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
