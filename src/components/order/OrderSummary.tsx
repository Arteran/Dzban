import { useGlaze } from '@/hooks/useGlaze';
import { useSelectedVase } from '@/hooks/useSelectedVase';
import { useShopStore } from '@/store/useShopStore';
import { formatSeams } from '@/utils/plural';
import { OrderActions } from './OrderActions';

export function OrderSummary() {
  const { kind, name } = useSelectedVase();
  const glaze = useGlaze();
  const seamCount = useShopStore((state) => state.seamCount);
  const isSent = useShopStore((state) => state.orderStatus === 'sent');

  const readyTitle = kind === 'Миска' ? 'Ваша миска готова' : 'Ваша ваза готова';
  const seams = seamCount > 0 ? `, ${formatSeams(seamCount)}` : '';

  return (
    <div className="absolute right-page bottom-[9%] w-[min(38vw,520px)] max-md:inset-x-5 max-md:bottom-5 max-md:w-auto">
      <div role="status">
        <h2 className="mb-4 text-[clamp(44px,6.2vw,96px)] leading-[0.92] font-medium tracking-[-0.055em] max-md:mb-2 max-md:text-[40px]">
          {isSent ? 'Зацвіло' : readyTitle}
        </h2>
        <p className="mb-5 max-md:mb-3">
          {isSent
            ? 'Дякуємо! Це навчальний сайт, тож кур’єр не приїде. Зате гілка розквітла.'
            : `${kind} «${name}», глазур «${glaze.name}», ${glaze.temperature}°${seams}.`}
        </p>
      </div>
      <OrderActions />
    </div>
  );
}
