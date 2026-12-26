import { useEffect, useRef, useState } from 'react';
import { animate, useReducedMotion } from 'motion/react';
import { formatRubles } from '@/utils/pricing';

interface AnimatedPriceProps {
  value: number;
  className?: string;
}

export function AnimatedPrice({ value, className = '' }: AnimatedPriceProps) {
  const reduceMotion = useReducedMotion();
  const previous = useRef(value);
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (reduceMotion) {
      previous.current = value;
      setDisplay(value);
      return;
    }
    const from = previous.current;
    previous.current = value;
    const controls = animate(from, value, {
      duration: 0.38,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => controls.stop();
  }, [value, reduceMotion]);

  return (
    <span className={`tabular-nums ${className}`}>{formatRubles(display)}</span>
  );
}
