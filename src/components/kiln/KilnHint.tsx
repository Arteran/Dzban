import { FIRED_TEXT, KILN_HINTS } from '@/data/kiln';
import { useGlaze } from '@/hooks/useGlaze';
import { useShopStore } from '@/store/useShopStore';

export function KilnHint() {
  const status = useShopStore((state) => state.kilnStatus);
  const glaze = useGlaze();
  const { title, text } =
    status === 'fired'
      ? { title: `${glaze.name}, ${glaze.temperature}°`, text: FIRED_TEXT }
      : KILN_HINTS[status];

  return (
    <div
      role="status"
      className="absolute top-[8%] left-page w-[290px] max-md:inset-x-5 max-md:top-auto max-md:bottom-36 max-md:w-auto max-md:text-center"
    >
      <h2 className="mb-3 text-[40px] leading-none font-medium tracking-[-0.045em] max-md:mb-2 max-md:text-[32px]">
        {title}
      </h2>
      <p>{text}</p>
    </div>
  );
}
