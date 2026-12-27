import { useRef, type ReactNode } from 'react';
import { useStageFrame } from '../../hooks/useStageFrame';
import { ramp } from '../../utils/math';

/** Прогрес сторінки: початок появи, повна видимість, початок зникнення, кінець */
export type RevealRange = [appear: number, shown: number, leave: number, gone: number];

interface RevealProps {
  children: ReactNode;
  range: RevealRange;
  compactRange?: RevealRange;
  /** На скільки екранів блок проїжджає знизу вгору */
  drift?: number;
  className?: string;
}

export default function Reveal({
  children,
  range,
  compactRange = range,
  drift = 0,
  className = '',
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useStageFrame(({ progress, viewport }) => {
    if (!ref.current) return;
    const [appear, shown, leave, gone] = viewport.isCompact ? compactRange : range;
    const opacity = ramp(progress, appear, shown) * (1 - ramp(progress, leave, gone));
    const shift = viewport.isCompact ? 0 : drift * ((shown + leave) / 2 - progress);

    ref.current.style.opacity = String(opacity);
    ref.current.style.visibility = opacity < 0.01 ? 'hidden' : 'visible';
    ref.current.style.transform = `translateY(${(shift * viewport.height).toFixed(1)}px)`;
  });

  return (
    <div ref={ref} className={`fixed inset-0 invisible pointer-events-none ${className}`}>
      {children}
    </div>
  );
}
