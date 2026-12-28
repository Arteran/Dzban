import { useRef } from 'react';
import type { Vec2 } from '@/types/geometry';
import { useStageFrame } from './useStageFrame';

/** Крайні черепки, до яких ведуть виноски: двоє зліва, двоє справа */
const pickTargets = (shards: Vec2[]) => {
  const byX = shards.toSorted((a, b) => a[0] - b[0]);
  const left = byX.slice(0, 3).sort((a, b) => a[1] - b[1]);
  const right = byX.slice(-3).sort((a, b) => a[1] - b[1]);
  return [left[0], left[2], right[0], right[2]];
};

/** Щокадру тягне лінії від підписів до черепків */
export function usePartLines() {
  const linesRef = useRef<SVGSVGElement>(null);
  const labelsRef = useRef<HTMLUListElement>(null);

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

  return { linesRef, labelsRef };
}
