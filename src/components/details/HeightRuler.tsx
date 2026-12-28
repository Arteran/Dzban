import { useRef } from 'react';
import { Reveal } from '@/components/ui/Reveal';
import { useSelectedVase } from '@/hooks/useSelectedVase';
import { useStageFrame } from '@/hooks/useStageFrame';
import { getMaxRadius } from '@/scene/vase/profile';
import { lerp, ramp } from '@/utils/math';
import { reducedMotion } from '@/utils/motion';

/** Розмірна лінія виростає від середини до країв вази */
export function HeightRuler() {
  const pathRef = useRef<SVGPathElement>(null);
  const labelRef = useRef<HTMLElement>(null);
  const vase = useSelectedVase();

  useStageFrame(({ progress, viewport, vase: pose }) => {
    if (progress < 2 || progress > 3 || !pathRef.current || !labelRef.current) return;
    const tick = viewport.isCompact ? 5 : 8;
    const x = pose.x - getMaxRadius(vase) * pose.scale - (viewport.isCompact ? 16 : 34);
    const top = pose.y - vase.halfHeight * pose.scale * 1.03;
    const bottom = pose.y + vase.halfHeight * pose.scale;
    const middle = (top + bottom) / 2;
    const growth = reducedMotion.matches ? 1 : ramp(progress, 2.08, 2.26);
    const from = lerp(middle, top, growth);
    const to = lerp(middle, bottom, growth);

    pathRef.current.setAttribute(
      'd',
      `M${x} ${from}V${to}M${x - tick} ${from}h${tick * 2}M${x - tick} ${to}h${tick * 2}`,
    );
    labelRef.current.style.left = `${x - 16}px`;
    labelRef.current.style.top = `${middle}px`;
  });

  return (
    <Reveal range={[2.06, 2.16, 2.7, 2.82]} className="z-40">
      <div aria-hidden="true">
        <svg
          className="absolute inset-0 size-full"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path ref={pathRef} />
        </svg>
        <b
          ref={labelRef}
          className="absolute -translate-x-full -translate-y-1/2 text-[30px] font-medium tracking-[-0.04em] whitespace-nowrap max-md:hidden"
        >
          {vase.facts[0].value}
        </b>
      </div>
    </Reveal>
  );
}
