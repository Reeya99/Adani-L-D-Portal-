import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../utils/formatters';
import { cardEntranceVariants } from '../../utils/motion';

export function Card({
  children,
  className = '',
  hoverable = false,
  animate = false,
  padding = 'p-6',
  onClick,
}) {
  const Component = animate || hoverable ? motion.div : 'div';
  const motionProps = animate
    ? {
        variants: cardEntranceVariants,
        initial: 'initial',
        animate: 'animate',
      }
    : {};

  return (
    <Component
      onClick={onClick}
      className={cn(
        'bg-white rounded-2xl border border-[#E8E4DC] shadow-[0_1px_2px_rgba(23,23,43,0.03)]',
        hoverable && 'transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(23,23,43,0.06)] hover:border-[#DCD6CA]',
        padding,
        className
      )}
      {...motionProps}
    >
      {children}
    </Component>
  );
}

export function CardHeader({ eyebrow, title, subtitle, action, className = '' }) {
  return (
    <div className={cn('flex flex-wrap items-start justify-between gap-3 mb-4', className)}>
      <div>
        {eyebrow && (
          <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#76798C] mb-1">
            {eyebrow}
          </div>
        )}
        {title && (
          <h3 className="text-[17px] font-bold text-[#17172B] tracking-[-0.015em] leading-snug">
            {title}
          </h3>
        )}
        {subtitle && (
          <p className="mt-0.5 text-[12.5px] text-[#646778]">{subtitle}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
