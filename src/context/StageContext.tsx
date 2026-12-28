import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { createStage, type Stage } from '../scene/createStage';

const StageContext = createContext<Stage | null>(null);

export function StageProvider({ children }: { children: ReactNode }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLCanvasElement>(null);
  const vaseRef = useRef<HTMLCanvasElement>(null);
  const [stage, setStage] = useState<Stage | null>(null);

  useEffect(() => {
    if (!trackRef.current || !backdropRef.current || !vaseRef.current) return;

    const nextStage = createStage({
      track: trackRef.current,
      backdropCanvas: backdropRef.current,
      vaseCanvas: vaseRef.current,
    });
    setStage(nextStage);

    return () => {
      setStage(null);
      nextStage.dispose();
    };
  }, []);

  return (
    <StageContext value={stage}>
      <canvas
        ref={backdropRef}
        aria-hidden="true"
        className="fixed top-0 left-0 z-0 min-h-[calc(100%+1px)]"
      />
      <canvas
        ref={vaseRef}
        aria-hidden="true"
        className="fixed top-0 left-0 z-20 pointer-events-none"
      />
      <div ref={trackRef} className="touch-pan-y">
        {children}
      </div>
    </StageContext>
  );
}

/** Поки полотна не створені, сцени ще немає */
// oxlint-disable-next-line react/only-export-components
export const useStage = () => useContext(StageContext);
