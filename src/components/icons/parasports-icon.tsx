
import type { ComponentProps } from 'react';

export const ParasportsIcon = (props: ComponentProps<'svg'>) => (
  <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="4" r="2" />
    <path d="M12 12h-4l-3 3" />
    <circle cx="6" cy="18" r="3" />
    <path d="M19 12h-2" />
    <path d="M15 12h-1.5" />
    <path d="M19 19l-3.5-2" />
  </svg>
);
