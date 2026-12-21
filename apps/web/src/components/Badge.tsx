import type { ReactNode } from 'react';

export type BadgeTone = 'ok' | 'warn' | 'error' | 'neutral';

interface BadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
}

export function Badge({ tone = 'neutral', children }: BadgeProps) {
  return (
    <span className="orbit-badge" data-tone={tone}>
      {children}
    </span>
  );
}
