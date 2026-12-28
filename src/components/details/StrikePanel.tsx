import { Button } from '@/components/ui/Button';
import { useStage } from '@/context/StageContext';
import { useGlaze } from '@/hooks/useGlaze';
import { useShopStore } from '@/store/useShopStore';
import { formatSeams } from '@/utils/plural';

export function StrikePanel() {
  const stage = useStage();
  const { textColor } = useGlaze();
  const seamCount = useShopStore((state) => state.seamCount);
  const inverseColor = textColor === '#ffffff' ? '#210b07' : '#ffffff';
  const hasSeams = seamCount > 0;

  return (
    <div className="absolute bottom-[11%] left-page w-[270px] max-md:inset-x-5 max-md:bottom-6 max-md:w-auto">
      <div role="status">
        <h2 className="mb-3 text-[40px] leading-none font-medium tracking-[-0.045em]">
          {hasSeams ? formatSeams(seamCount) : 'Вдарте її'}
        </h2>
        <p>
          {hasSeams
            ? 'Цей узір тепер лише ваш. Бийте ще або покрутіть вазу.'
            : 'Торкніться вази. Звідти розповзуться тріщини, і їх заллє золото.'}
        </p>
      </div>
      <Button
        onClick={() => stage?.strike()}
        className="mt-4"
        style={{ background: textColor, color: inverseColor }}
      >
        Вдарити
      </Button>
    </div>
  );
}
