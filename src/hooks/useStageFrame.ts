import { useEffect, useEffectEvent } from 'react';
import { useStage } from '../context/StageContext';
import type { StageFrame } from '../scene/createStage';

/** Викликається щокадру повз React: тут міняємо лише стилі через ref */
export function useStageFrame(onFrame: (frame: StageFrame) => void) {
  const stage = useStage();
  const handleFrame = useEffectEvent(onFrame);

  useEffect(() => stage?.subscribe((frame) => handleFrame(frame)), [stage]);
}
