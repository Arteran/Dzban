import { useId, type ComponentProps } from 'react';

interface TextFieldProps extends ComponentProps<'input'> {
  label: string;
  error?: string;
}

export default function TextField({ label, error, ...props }: TextFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div>
      <label htmlFor={id} className="block text-[15px]">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className="h-11 w-full border-b-[1.5px] border-current bg-transparent text-[22px] font-medium tracking-[-0.03em] outline-none placeholder:text-ink/45 focus:border-clay focus:shadow-[0_1.5px_0_var(--color-clay)] focus-visible:outline-none aria-invalid:border-[#b3261e]"
        {...props}
      />
      {error && (
        <p id={errorId} className="mt-1.5 text-[15px] leading-tight text-[#b3261e]">
          {error}
        </p>
      )}
    </div>
  );
}
