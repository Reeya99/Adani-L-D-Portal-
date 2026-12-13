import React from 'react';

export function PageHeader({ eyebrow, title, subtitle, rightContent }) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between mb-7">
      <div>
        {eyebrow && (
          <div className="flex items-center gap-2 mb-1.5">
            <span className="inline-block w-3.5 h-[2.5px] rounded-full adani-gradient-horizontal" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#6E7185]">
              {eyebrow}
            </span>
          </div>
        )}
        <h1 className="text-[26px] sm:text-[30px] font-bold tracking-[-0.025em] text-[#17172B] leading-tight">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1 text-[13.5px] text-[#5B5E70] leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
      {rightContent && (
        <div className="flex flex-wrap items-center gap-2.5">
          {rightContent}
        </div>
      )}
    </div>
  );
}
