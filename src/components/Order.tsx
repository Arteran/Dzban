import { useStage } from '../context/StageContext';
import { useGlaze, useSelectedVase, useShopStore } from '../store/useShopStore';
import { formatSeams } from '../utils/plural';
import OrderForm from './OrderForm';
import Button from './ui/Button';
import Reveal from './ui/Reveal';

export default function Order() {
  const stage = useStage();
  const vase = useSelectedVase();
  const glaze = useGlaze();
  const seamCount = useShopStore((state) => state.seamCount);
  const orderStatus = useShopStore((state) => state.orderStatus);
  const openOrder = useShopStore((state) => state.openOrder);
  const resetOrder = useShopStore((state) => state.resetOrder);

  const isSent = orderStatus === 'sent';
  const inverseColor = glaze.fieldText === '#ffffff' ? '#15161a' : '#ffffff';
  const readyTitle = vase.kind === 'Миска' ? 'Ваша миска готова' : 'Ваша ваза готова';
  const seams = seamCount > 0 ? `, ${formatSeams(seamCount)}` : '';

  const startAgain = () => {
    resetOrder();
    stage?.scrollToScene('shelf');
  };

  return (
    <section className="h-dvh" style={{ color: glaze.fieldText }} aria-label="Замовлення">
      {/* На широкому екрані форма під полотном, щоб квіти заходили на її край */}
      <Reveal range={[3.8, 3.96, 9, 10]} className="z-10 max-form:z-30">
        {orderStatus === 'filling' ? (
          <OrderForm />
        ) : (
          <div className="absolute right-page bottom-[9%] w-[min(38vw,520px)] max-md:inset-x-5 max-md:bottom-5 max-md:w-auto">
            <div role="status">
              <h2 className="mb-4.5 text-[clamp(44px,6.2vw,96px)] leading-[0.92] font-medium tracking-[-0.055em] max-md:mb-2 max-md:text-[40px]">
                {isSent ? 'Зацвіло' : readyTitle}
              </h2>
              <p className="mb-5.5 max-md:mb-3">
                {isSent
                  ? 'Дякуємо! Це навчальний сайт, тож кур’єр не приїде. Зате гілка розквітла.'
                  : `${vase.kind} «${vase.name}», глазур «${glaze.name}», ${glaze.temperature}°${seams}.`}
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 max-md:flex-nowrap max-md:gap-2 max-md:text-[16px]">
              {!isSent && (
                <Button
                  onClick={openOrder}
                  style={{ background: glaze.fieldText, color: inverseColor }}
                >
                  Замовити за {vase.price}
                </Button>
              )}
              <Button variant="outline" onClick={startAgain}>
                Зібрати іншу
              </Button>
            </div>
          </div>
        )}
      </Reveal>
    </section>
  );
}
