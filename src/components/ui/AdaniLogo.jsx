import React from 'react';

export function AdaniWordmark({ size = 'md', className = '' }) {
  const sizes = {
    sm: 'text-[22px]',
    md: 'text-[27px]',
    lg: 'text-[34px]',
  };

  return (
    <span
      className={`inline-block font-extrabold tracking-[-0.045em] leading-none adani-gradient-text select-none ${sizes[size] || sizes.md} ${className}`}
      style={{ fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif" }}
    >
      adani
    </span>
  );
}
