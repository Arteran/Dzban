import type { ComponentProps } from 'react';

interface ButtonProps extends ComponentProps<'button'> {
  /** Обведена кнопка бере колір тексту навколо */
  variant?: 'filled' | 'outline';
}

export default function Button({
  variant = 'filled',
  type = 'button',
  className = '',
  ...props
}: ButtonProps) {
  const variantClass = variant === 'outline' ? 'shadow-[inset_0_0_0_1.5px_currentColor]' : '';

  return (
    <button
      type={type}
      className={`inline-flex min-h-13 items-center justify-center rounded-full px-7 font-medium whitespace-nowrap cursor-pointer pointer-events-auto max-md:px-5 ${variantClass} ${className}`}
      {...props}
    />
  );
}
