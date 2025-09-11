
import type { ComponentProps } from 'react';

export const FootballIcon = (props: ComponentProps<'svg'>) => (
  <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <path d="m12 2-1.45 4.14 4.14 1.45-1.45-4.14-1.24 2.5Z" />
    <path d="M12 22l1.45-4.14-4.14-1.45 1.45 4.14 1.24-2.5Z" />
    <path d="M2 12l4.14 1.45-1.45 4.14L2 12Z" />
    <path d="M22 12l-4.14-1.45 1.45-4.14L22 12Z" />
    <path d="M17.86 7.86 12 10l-5.86-2.14" />
    <path d="M6.14 16.14 12 14l5.86 2.14" />
  </svg>
);
