import React from 'react';
import { cn } from '../../utils/formatters';

const TONES = {
  green: 'bg-[#E7F6EC] text-[#1D7A42] border-[#CDEBD6]',
  amber: 'bg-[#FDF4E2] text-[#A86200] border-[#F5DFB5]',
  red: 'bg-[#FCEBED] text-[#B8224A] border-[#F6CED6]',
  blue: 'bg-[#E7F3FB] text-[#006AA3] border-[#C9E4F7]',
  purple: 'bg-[#F2ECFA] text-[#643B94] border-[#E0D1F4]',
  neutral: 'bg-[#F2F0EB] text-[#4A4D5E] border-[#E4E0D7]',
  dark: 'bg-[#17172B] text-white border-[#17172B]',
};

export function Badge({ children, tone = 'neutral', className = '', dot = false }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11.5px] font-semibold leading-5 whitespace-nowrap',
        TONES[tone] || TONES.neutral,
        className
      )}
    >
      {dot && (
        <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />
      )}
      {children}
    </span>
  );
}

export function statusToTone(status) {
  const s = String(status || '').toLowerCase();
  if (
    s.includes('active') ||
    s.includes('ready') ||
    s.includes('completed') ||
    s.includes('present') ||
    s.includes('accepted') ||
    s.includes('delivered') ||
    s.includes('published') ||
    s.includes('sent') ||
    s.includes('approved')
  ) {
    return 'green';
  }
  if (
    s.includes('at-risk') ||
    s.includes('at risk') ||
    s.includes('rejected') ||
    s.includes('absent') ||
    s.includes('overdue') ||
    s.includes('inactive') ||
    s.includes('not started')
  ) {
    return 'red';
  }
  if (
    s.includes('pending') ||
    s.includes('draft') ||
    s.includes('partial') ||
    s.includes('started') ||
    s.includes('in progress') ||
    s.includes('warning') ||
    s.includes('waitlist')
  ) {
    return 'amber';
  }
  if (s.includes('mandatory for all')) return 'red';
  if (s.includes('mandatory role')) return 'purple';
  if (s.includes('online') || s.includes('virtual') || s.includes('teams')) return 'purple';
  if (s.includes('offline') || s.includes('classroom') || s.includes('workshop')) return 'blue';
  return 'neutral';
}
