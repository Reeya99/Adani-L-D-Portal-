import React from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { cn } from '../../utils/formatters';

const VARIANTS = {
  primary: 'bg-[#17172B] text-white hover:bg-[#252542] border border-[#17172B] shadow-xs',
  gradient: 'adani-gradient text-white border border-transparent shadow-sm hover:opacity-95',
  secondary: 'bg-white text-[#17172B] border border-[#DEDAD0] hover:bg-[#FAF8F4]',
  ghost: 'bg-transparent text-[#4A4D5E] hover:bg-[#F3F0EA] hover:text-[#17172B] border border-transparent',
  danger: 'bg-[#FCEBED] text-[#B8224A] border border-[#F5CBD4] hover:bg-[#F9DDE2]',
};

const SIZES = {
  sm: 'h-8 px-3.5 text-[12.5px] gap-1.5',
  md: 'h-10 px-5 text-[13.5px] gap-2',
  lg: 'h-11 px-6 text-[14px] gap-2',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  type = 'button',
  onClick,
  ...props
}) {
  return (
    <motion.button
      type={type}
      whileTap={disabled || loading ? undefined : { scale: 0.98 }}
      disabled={disabled || loading}
      onClick={onClick}
      className={cn(
        'inline-flex items-center justify-center rounded-full font-semibold transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap',
        VARIANTS[variant] || VARIANTS.primary,
        SIZES[size] || SIZES.md,
        className
      )}
      {...props}
    >
      {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
      {children}
    </motion.button>
  );
}
