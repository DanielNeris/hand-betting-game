import type { ReactNode } from 'react'

interface PanelProps {
  children: ReactNode;
  className?: string;
  title?: string;
}

export function Panel({ children, className = '', title }: PanelProps) {
  return (
    <section
      className={`rounded-card bg-surface/80 ring-1 ring-line shadow-card backdrop-blur-sm ${className}`}
    >
      {title && (
        <header className="px-5 pt-4">
          <h2 className="font-display text-sm uppercase tracking-[0.22em] text-accent">{title}</h2>
          <div className="rule mt-2 h-px w-full opacity-70" />
        </header>
      )}
      <div className="p-5">{children}</div>
    </section>
  )
}
