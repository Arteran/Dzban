import { Button } from '@/components/ui/Button';
import { useStage } from '@/context/StageContext';
import { FIRE_BUTTON_LABELS } from '@/data/kiln';
import { useHoldToFire } from '@/hooks/useHoldToFire';
import { useShopStore } from '@/store/useShopStore';

export function KilnActions() {
  const stage = useStage();
  const status = useShopStore((state) => state.kilnStatus);
  const holdHandlers = useHoldToFire();

  return (
    <div className="absolute inset-x-0 bottom-5 flex justify-center gap-2">
      <Button
        {...holdHandlers}
        className="touch-none bg-(--kiln-text) text-(--kiln-inverse) select-none [-webkit-touch-callout:none]"
      >
        {FIRE_BUTTON_LABELS[status]}
      </Button>
      {status === 'fired' && (
        <Button variant="outline" onClick={() => stage?.scrollToScene('details', 0.36)}>
          Далі
        </Button>
      )}
    </div>
  );
}
