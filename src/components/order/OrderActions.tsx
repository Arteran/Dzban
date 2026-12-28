import { Button } from '@/components/ui/Button';
import { useStage } from '@/context/StageContext';
import { useGlaze } from '@/hooks/useGlaze';
import { useSelectedVase } from '@/hooks/useSelectedVase';
import { useShopStore } from '@/store/useShopStore';

export function OrderActions() {
  const stage = useStage();
  const { price } = useSelectedVase();
  const { fieldText } = useGlaze();
  const isSent = useShopStore((state) => state.orderStatus === 'sent');
  const openOrder = useShopStore((state) => state.openOrder);
  const resetOrder = useShopStore((state) => state.resetOrder);
  const inverseColor = fieldText === '#ffffff' ? '#15161a' : '#ffffff';

  const handleStartAgain = () => {
    resetOrder();
    stage?.scrollToScene('shelf');
  };

  return (
    <div className="flex flex-wrap gap-2 max-md:flex-nowrap max-md:text-[15px] max-md:*:px-3">
      {!isSent && (
        <Button onClick={openOrder} style={{ background: fieldText, color: inverseColor }}>
          Замовити за {price}
        </Button>
      )}
      <Button variant="outline" onClick={handleStartAgain}>
        Зібрати іншу
      </Button>
    </div>
  );
}
