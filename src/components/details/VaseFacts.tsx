import { useSelectedVase } from '@/hooks/useSelectedVase';

export function VaseFacts() {
  const { facts } = useSelectedVase();

  return (
    <dl className="absolute top-[11%] right-page w-[270px] max-md:inset-x-5 max-md:top-auto max-md:bottom-6 max-md:w-auto">
      {facts.map(({ label, value }) => (
        <div
          key={label}
          className="flex items-baseline justify-between gap-5 border-t border-current py-3"
        >
          <dt>{label}</dt>
          <dd className="text-[30px] leading-none font-medium tracking-[-0.04em] whitespace-nowrap">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
