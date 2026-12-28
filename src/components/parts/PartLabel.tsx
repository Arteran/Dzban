import type { VasePart } from '@/types/shop';

interface PartLabelProps {
  part: VasePart;
}

export function PartLabel({ part }: PartLabelProps) {
  return (
    <li className={`w-[220px] max-md:w-auto md:absolute ${part.className}`}>
      <h3 className="mb-1 text-[24px] leading-[1.15] font-medium tracking-[-0.03em] max-md:text-[19px]">
        {part.title}
      </h3>
      <p>{part.text}</p>
    </li>
  );
}
