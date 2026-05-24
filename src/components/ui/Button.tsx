import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'higher' | 'lower'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  children: ReactNode;
}

const BASE =
  'inline-flex items-center justify-center gap-2 font-display tracking-wide rounded-xl px-5 py-3 ' +
  'transition-all duration-150 select-none disabled:cursor-not-allowed disabled:opacity-40 disabled:saturate-50 ' +
  'enabled:hover:-translate-y-0.5 enabled:active:translate-y-0 enabled:active:scale-[0.98]'

const VARIANTS: Record<Variant, string> = {
  primary:
    'bg-linear-to-b from-primary to-primary-hover text-fg shadow-glow ' +
    'enabled:hover:from-accent enabled:hover:to-primary',
  secondary: 'bg-elevated text-fg ring-1 ring-line enabled:hover:ring-accent/50 enabled:hover:bg-elevated/80',
  ghost: 'bg-transparent text-muted ring-1 ring-line enabled:hover:text-fg enabled:hover:ring-accent/40',
  higher:
    'bg-linear-to-b from-win to-[#16a34a] text-fg shadow-[0_14px_30px_-16px_rgba(34,197,94,0.85)] ' +
    'enabled:hover:brightness-110',
  lower:
    'bg-linear-to-b from-loss to-[#dc2626] text-fg shadow-[0_14px_30px_-16px_rgba(239,68,68,0.85)] ' +
    'enabled:hover:brightness-110',
}

export function Button({ variant = 'primary', className = '', children, ...rest }: ButtonProps) {
  return (
    <button className={`${BASE} ${VARIANTS[variant]} ${className}`} {...rest}>
      {children}
    </button>
  )
}
