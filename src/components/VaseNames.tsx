import { useRef } from 'react';
import { VASES } from '../data/vases';
import { useStageFrame } from '../hooks/useStageFrame';
import { clamp, ease, wrapDistance } from '../utils/math';

export default function VaseNames() {
  const listRef = useRef<HTMLDivElement>(null);

  useStageFrame(({ carousel, entrance, pointer }) => {
    const appeared = ease(entrance / 0.75);

    [...(listRef.current?.children ?? [])].forEach((element, index) => {
      const offset = wrapDistance(index - carousel, VASES.length);
      const { style } = element as HTMLElement;
      const parallax = (pointer[0] * 9).toFixed(1);
      style.transform = `translate(calc(${offset * 62}vw - ${parallax}px), ${(1 - appeared) * 34}%)`;
      style.opacity = String(clamp(1.25 - Math.abs(offset) * 1.5) * appeared);
    });
  });

  return (
    <div
      ref={listRef}
      aria-hidden="true"
      className="text-[clamp(110px,min(25vw,46vh),520px)] leading-[0.8] font-semibold tracking-[-0.065em]"
    >
      {VASES.map((vase) => (
        <span
          key={vase.id}
          className="absolute inset-x-0 text-center opacity-0 max-md:top-[12%]!"
          style={{ top: vase.nameTop, color: vase.nameColor }}
        >
          {vase.name}
        </span>
      ))}
    </div>
  );
}
