import { Reveal } from '@/components/ui/Reveal';
import { useGlaze } from '@/hooks/useGlaze';
import { HeightRuler } from './HeightRuler';
import { StrikePanel } from './StrikePanel';
import { VaseFacts } from './VaseFacts';

export function DetailsSection() {
  const { textColor } = useGlaze();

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
        <StrikePanel />
      </Reveal>

      <Reveal
        range={[2.12, 2.26, 2.68, 2.84]}
        compactRange={[2.45, 2.53, 2.74, 2.86]}
        drift={0.9}
        className="z-40"
      >
        <VaseFacts />
      </Reveal>
    </section>
  );
}
