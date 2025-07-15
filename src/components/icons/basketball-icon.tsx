
import type { ComponentProps } from 'react';

export const BasketballIcon = (props: ComponentProps<'svg'>) => (
  <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 12c-2.8 0-5 2.2-5 5s2.2 5 5 5 5-2.2 5-5-2.2-5-5-5z" />
    <path d="M12 12V2" />
    <path d="m5 7 14 0" />
    <path d="M5 7a7 7 0 0 0 14 0" />
  </svg>
);
