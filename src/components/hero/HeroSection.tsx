import { Logo } from '@/components/ui/Logo';
import { Reveal } from '@/components/ui/Reveal';
import { useSelectedVase } from '@/hooks/useSelectedVase';
import { HeroActions } from './HeroActions';
import { VaseNames } from './VaseNames';
import { VasePicker } from './VasePicker';

export function HeroSection() {
  const { textColor, description } = useSelectedVase();

  return (
    <section className="h-[150lvh]" aria-label="Вибір вази">
      <Reveal range={[-1, -0.5, 0.2, 0.5]} className="z-10">
        <VaseNames />
      </Reveal>

      <Reveal range={[-1, -0.5, 0.12, 0.4]} className="z-40">
        <div className="flex h-full flex-col justify-between p-page" style={{ color: textColor }}>
          <Logo />

          <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-6 max-md:grid-cols-1 max-md:justify-items-center max-md:gap-3 max-md:text-center">
            <p className="max-w-[270px]">{description}</p>
            <VasePicker />
            <HeroActions />
          </div>
        </div>
      </Reveal>
    </section>
  );
}
