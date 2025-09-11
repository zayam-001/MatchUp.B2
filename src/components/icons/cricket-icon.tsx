
import type { ComponentProps } from 'react';

export const CricketIcon = (props: ComponentProps<'svg'>) => (
  <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m13.16 13.16 5.68-5.68" />
    <path d="M11.75 16.25 2.5 7l3.5-3.5 9.25 9.25" />
    <path d="M14.25 18.75 5 9.5l1.5-1.5 9.25 9.25" />
    <circle cx="18" cy="6" r="2" />
  </svg>
);
