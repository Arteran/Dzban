import { useStage } from '@/context/StageContext';
import { useSelectedVase } from '@/hooks/useSelectedVase';
import type { Vase } from '@/types/shop';

interface VaseSwatchProps {
  vase: Vase;
  index: number;
}

export function VaseSwatch({ vase, index }: VaseSwatchProps) {
  const stage = useStage();
  const { id: selectedId, field, textColor } = useSelectedVase();
  const isSelected = vase.id === selectedId;
  const ring = isSelected
    ? `inset 0 0 0 3px ${field}, 0 0 0 2.5px ${textColor}`
    : `inset 0 0 0 1.5px ${textColor}`;

  return (
    <button
      type="button"
      aria-label={vase.swatchLabel}
      aria-pressed={isSelected}
      onClick={() => stage?.selectVase(index)}
      className="grid size-12 cursor-pointer place-items-center rounded-full pointer-events-auto"
    >
      <span
        className="block size-8.5 rounded-full"
        style={{ background: vase.swatch, boxShadow: ring }}
      />
    </button>
  );
}
