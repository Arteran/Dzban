import { useRef } from 'react';
import { VASE_PARTS } from '../data/parts';
import { useStageFrame } from '../hooks/useStageFrame';
import { useGlaze } from '../store/useShopStore';
import type { Vec2 } from '../types/geometry';
import Reveal from './ui/Reveal';

/** Крайні черепки, до яких ведуть виноски: двоє зліва, двоє справа */
const pickTargets = (shards: Vec2[]) => {
  const byX = shards.toSorted((a, b) => a[0] - b[0]);
  const left = byX.slice(0, 3).sort((a, b) => a[1] - b[1]);
  const right = byX.slice(-3).sort((a, b) => a[1] - b[1]);
  return [left[0], left[2], right[0], right[2]];
};

export default function Parts() {
  const linesRef = useRef<SVGSVGElement>(null);
  const labelsRef = useRef<HTMLUListElement>(null);
  const { fieldText } = useGlaze();

  useStageFrame(({ shards, viewport }) => {
    if (!shards.length || viewport.isCompact || !linesRef.current || !labelsRef.current) return;
    const labels = [...labelsRef.current.children].map((label) => label.getBoundingClientRect());

    pickTargets(shards).forEach(([x, y], index) => {
      const label = labels[index];
      const startX = index < 2 ? label.right + 12 : label.left - 12;
      const startY = label.top + 17;
      const line = linesRef.current?.children[index];
      line?.setAttribute('d', `M${startX} ${startY}L${(startX + x) / 2} ${startY}L${x} ${y}`);
    });
  });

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

        <h2 className="absolute top-page left-page max-w-[420px] text-[clamp(36px,4.4vw,68px)] leading-[0.95] font-medium tracking-[-0.05em]">
          З чого вона зроблена
        </h2>

        <ul
          ref={labelsRef}
          className="max-md:absolute max-md:inset-x-5 max-md:bottom-7.5 max-md:grid max-md:grid-cols-2 max-md:gap-5 max-md:text-[15px] max-md:leading-[1.3]"
        >
          {VASE_PARTS.map(({ title, text, className }) => (
            <li key={title} className={`w-[220px] max-md:w-auto md:absolute ${className}`}>
              <h3 className="mb-1.25 text-[24px] leading-[1.15] font-medium tracking-[-0.03em] max-md:text-[19px]">
                {title}
              </h3>
              <p>{text}</p>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}
