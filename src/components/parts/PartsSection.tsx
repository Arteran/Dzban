import { Reveal } from '@/components/ui/Reveal';
import { VASE_PARTS } from '@/data/parts';
import { useGlaze } from '@/hooks/useGlaze';
import { usePartLines } from '@/hooks/usePartLines';
import { PartLabel } from './PartLabel';

export function PartsSection() {
  const { fieldText } = useGlaze();
  const { linesRef, labelsRef } = usePartLines();

  return (
    <section className="h-[340lvh]" style={{ color: fieldText }} aria-label="З чого зроблена ваза">
      <Reveal range={[3.06, 3.28, 3.5, 3.62]} className="z-40">
        <svg
          ref={linesRef}
          aria-hidden="true"
          className="absolute inset-0 size-full max-md:hidden"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          {VASE_PARTS.map(({ title }) => (
            <path key={title} />
          ))}
        </svg>

        <h2 className="absolute top-page left-page max-w-[420px] text-[clamp(32px,4.4vw,68px)] leading-[0.95] font-medium tracking-[-0.05em]">
          З чого вона зроблена
        </h2>

        <ul
          ref={labelsRef}
          className="max-md:absolute max-md:inset-x-5 max-md:bottom-7 max-md:grid max-md:grid-cols-2 max-md:gap-5 max-md:text-[15px] max-md:leading-[1.3]"
        >
          {VASE_PARTS.map((part) => (
            <PartLabel key={part.title} part={part} />
          ))}
        </ul>
      </Reveal>
    </section>
  );
}
