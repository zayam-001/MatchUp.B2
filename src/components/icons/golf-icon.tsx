
import type { ComponentProps } from 'react';

export const GolfIcon = (props: ComponentProps<'svg'>) => (
  <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 18h-3l-6-6-3 3h-3" />
    <path d="M18 18v-3" />
    <path d="M18 15l-3-3" />
  </svg>
);
