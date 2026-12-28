import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { useOrderForm } from '@/hooks/useOrderForm';
import { useSelectedVase } from '@/hooks/useSelectedVase';
import { useStageFrame } from '@/hooks/useStageFrame';
import { useShopStore } from '@/store/useShopStore';

/** Як далеко від осі вази починається форма: тут її край уже під квітами */
const FLOWERS_REACH = 1.5;

export function OrderForm() {
  const { formRef, fields, errors, handleChange, handleSubmit } = useOrderForm();
  const { price } = useSelectedVase();
  const resetOrder = useShopStore((state) => state.resetOrder);

  useStageFrame(({ vase, progress }) => {
    if (progress < 3.8) return;
    formRef.current?.style.setProperty('--flowers', `${vase.x + vase.scale * FLOWERS_REACH}px`);
  });

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={handleSubmit}
      className="order-form pointer-events-auto absolute inset-y-0 left-[min(var(--flowers),100%-var(--spacing-page)-480px)] my-auto h-fit w-[480px] max-form:inset-x-3 max-form:top-auto max-form:bottom-3 max-form:mx-auto max-form:w-auto max-form:max-w-[520px] rounded-[28px] bg-[#fff6ec] p-9 text-ink max-md:rounded-3xl max-form:p-5"
    >
      <h2 className="mb-6 text-[40px] leading-none font-medium tracking-[-0.045em] max-form:mb-3 max-form:text-[28px]">
        Кому її везти?
      </h2>
      <div className="grid gap-5 max-form:gap-3">
        <TextField
          label="Ім’я"
          name="name"
          autoComplete="given-name"
          // На телефоні клавіатура одразу затулила б вазу
          autoFocus={window.matchMedia('(pointer: fine)').matches}
          value={fields.name}
          error={errors.name}
          onChange={handleChange}
        />
        <TextField
          label="Телефон"
          name="phone"
          type="tel"
          autoComplete="tel"
          placeholder="067 123 45 67"
          value={fields.phone}
          error={errors.phone}
          onChange={handleChange}
        />
      </div>
      <div className="mt-7 flex gap-2 max-form:mt-4">
        <Button type="submit" className="bg-ink text-white">
          Замовити за {price}
        </Button>
        <Button onClick={resetOrder}>Назад</Button>
      </div>
      <p className="mt-4 text-[15px] leading-snug max-form:mt-2">
        Сайт навчальний: дані нікуди не надсилаються.
      </p>
    </form>
  );
}
