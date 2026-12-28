import { Button } from '@/components/ui/Button';
import { useStage } from '@/context/StageContext';
import { useSelectedVase } from '@/hooks/useSelectedVase';

export function HeroActions() {
  const stage = useStage();
  const { price, buttonColor, buttonTextColor } = useSelectedVase();

  return (
    <div className="flex items-center justify-end gap-5 max-md:w-full max-md:justify-between">
      <b className="text-[24px] font-medium tracking-[-0.03em] whitespace-nowrap">{price}</b>
      <Button
        onClick={() => stage?.goToKiln()}
        style={{ background: buttonColor, color: buttonTextColor }}
      >
        Запекти свою
      </Button>
    </div>
  );
}
