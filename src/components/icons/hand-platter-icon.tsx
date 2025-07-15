
import type { ComponentProps } from 'react';

export const HandPlatter = (props: ComponentProps<'svg'>) => ( // Placeholder for Yoga
  <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3a7 7 0 0 1 7 7c0 5-7 11-7 11s-7-6-7-11a7 7 0 0 1 7-7z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);
