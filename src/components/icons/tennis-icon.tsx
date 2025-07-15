
import type { ComponentProps } from 'react';

export const TennisIcon = (props: ComponentProps<'svg'>) => (
  <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m15.5 15.5 2.5 2.5" />
    <path d="M11 11c3.9-3.9 3.9-10.2 0-14.1-3.9-3.9-10.2-3.9-14.1 0 3.9 3.9 10.2 3.9 14.1 0z" />
    <circle cx="18" cy="18" r="4" />
  </svg>
);
