import { VASES } from '@/data/vases';
import { VaseSwatch } from './VaseSwatch';

export function VasePicker() {
  return (
    <div role="group" aria-label="Виберіть вазу" className="flex gap-1">
      {VASES.map((vase, index) => (
        <VaseSwatch key={vase.id} vase={vase} index={index} />
      ))}
    </div>
  );
}
