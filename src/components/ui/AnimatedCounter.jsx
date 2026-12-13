import React, { useEffect, useState } from 'react';
import { animate, useReducedMotion } from 'framer-motion';

export function AnimatedCounter({
  value,
  duration = 0.8,
  prefix = '',
  suffix = '',
  decimals = 0,
  formatLocale = true,
}) {
  const shouldReduceMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState(shouldReduceMotion ? value : 0);

  useEffect(() => {
    if (shouldReduceMotion) {
      setDisplayValue(value);
      return undefined;
    }

    const controls = animate(0, Number(value) || 0, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        setDisplayValue(latest);
      },
    });

    return () => controls.stop();
  }, [value, duration, shouldReduceMotion]);

  const formatted = (() => {
    const rounded = decimals > 0
      ? Number(displayValue).toFixed(decimals)
      : Math.round(displayValue);
    if (formatLocale && decimals === 0) {
      return Number(rounded).toLocaleString('en-IN');
    }
    return rounded;
  })();

  return (
    <span className="tabular-nums">
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}
