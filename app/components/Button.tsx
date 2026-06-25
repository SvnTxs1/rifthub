import { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary';
  children: ReactNode;
}

export function Button({ variant = 'primary', className = '', children, ...props }: ButtonProps) {
  const base = 'inline-flex items-center justify-center rounded-3xl px-5 py-3 text-sm font-semibold transition';
  const styles =
    variant === 'secondary'
      ? 'bg-transparent border border-border text-white hover:border-primary'
      : 'bg-primary text-white hover:bg-primaryHover';

  return (
    <button className={`${base} ${styles} ${className}`} {...props}>
      {children}
    </button>
  );
}
