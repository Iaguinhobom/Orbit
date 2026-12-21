import type { ReactNode } from 'react';

interface PanelProps {
  title?: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
}

export function Panel({ title, subtitle, action, children }: PanelProps) {
  return (
    <section className="orbit-panel">
      {(title || action) && (
        <header className="orbit-panel-header">
          <div>
            {title && <h2 className="orbit-panel-title">{title}</h2>}
            {subtitle && <p className="orbit-panel-subtitle">{subtitle}</p>}
          </div>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}
