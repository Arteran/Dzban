import { useStage } from '../context/StageContext';
import { VASES } from '../data/vases';
import { useSelectedVase } from '../store/useShopStore';

export default function VasePicker() {
  const stage = useStage();
  const selectedVase = useSelectedVase();

  return (
    <div role="group" aria-label="Виберіть вазу" className="flex gap-1">
      {VASES.map((vase, index) => {
        const isSelected = vase.id === selectedVase.id;
        const ring = isSelected
          ? `inset 0 0 0 3px ${selectedVase.field}, 0 0 0 2.5px ${selectedVase.textColor}`
          : `inset 0 0 0 1.5px ${selectedVase.textColor}`;

        return (
          <button
            key={vase.id}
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
      })}
    </div>
  );
}
