import React from 'react';
import type { Theme } from '../config/themes';

interface Props {
  theme: Theme;
  className?: string;
  children: React.ReactNode;
}

const Card: React.FC<Props> = ({ theme, className = '', children }) => (
  <section
    className={`pointer-events-auto w-full bg-white/70 backdrop-blur-md rounded-3xl p-5 sm:p-8 shadow-xl border-4 ${theme.cardBorder} ${className}`}
  >
    {children}
  </section>
);

export default Card;
