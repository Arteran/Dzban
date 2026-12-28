import { Reveal } from '@/components/ui/Reveal';
import { useGlaze } from '@/hooks/useGlaze';
import { useShopStore } from '@/store/useShopStore';
import { OrderForm } from './OrderForm';
import { OrderSummary } from './OrderSummary';

export function OrderSection() {
  const { fieldText } = useGlaze();
  const isFilling = useShopStore((state) => state.orderStatus === 'filling');

  return (
    <section className="h-dvh" style={{ color: fieldText }} aria-label="Замовлення">
      {/* На широкому екрані форма під полотном, щоб квіти заходили на її край */}
      <Reveal range={[3.8, 3.96, 9, 10]} className="z-10 max-form:z-30">
        {isFilling ? <OrderForm /> : <OrderSummary />}
      </Reveal>
    </section>
  );
}
