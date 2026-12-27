import { useEffect, type KeyboardEvent, type PointerEvent } from 'react';
import { useStage } from '../context/StageContext';

const isPressKey = (key: string) => key === ' ' || key === 'Enter';

/** Піч гріє, поки кнопку тримають мишкою, пальцем або з клавіатури */
export function useHoldToFire() {
  const stage = useStage();

  useEffect(() => {
    if (!stage) return;
    const events = new AbortController();
    const listen = { signal: events.signal };
    const releaseKey = (event: globalThis.KeyboardEvent) => {
      if (isPressKey(event.key)) stage.stopFiring();
    };

    window.addEventListener('pointerup', stage.stopFiring, listen);
    window.addEventListener('pointercancel', stage.stopFiring, listen);
    window.addEventListener('blur', stage.stopFiring, listen);
    window.addEventListener('keyup', releaseKey, listen);

    return () => events.abort();
  }, [stage]);

  return {
    onPointerDown: (event: PointerEvent<HTMLButtonElement>) => {
      if (event.button !== 0) return;
      event.preventDefault();
      event.currentTarget.focus({ preventScroll: true });
      stage?.startFiring();
    },
    onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => {
      if (!isPressKey(event.key)) return;
      event.preventDefault();
      if (!event.repeat) stage?.startFiring();
    },
  };
}
