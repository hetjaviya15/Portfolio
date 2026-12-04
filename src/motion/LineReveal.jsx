import { useEffect, useRef } from 'react';
import { useInView } from 'framer-motion';
import { useQuietMotion } from './settings';

// Reveal the existing typeset lines without wrapping words or duplicating accessible text.
export default function LineReveal({ children, className, delay = 0 }) {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, amount: 0.15 }),
    quiet = useQuietMotion();
  useEffect(() => {
    const el = ref.current;
    if (!seen || quiet || !el.animate) return;
    const lineHeight = parseFloat(getComputedStyle(el).lineHeight);
    const rows = Math.max(1, Math.round(el.clientHeight / lineHeight));
    const frames = Array.from({ length: rows }, (_, row) => {
      const top = (row / rows) * 100,
        bottom = ((row + 1) / rows) * 100;
      const mask = (width) =>
        `polygon(0 0,100% 0,100% ${top}%,${width}% ${top}%,${width}% ${bottom}%,0 ${bottom}%)`;
      return [
        { clipPath: mask(0), offset: row / rows },
        { clipPath: mask(100), offset: (row + 0.999) / rows },
      ];
    }).flat();
    const animation = el.animate(frames, {
      duration: Math.min(850, rows * 135),
      delay,
      fill: 'backwards',
      easing: 'linear',
    });
    return () => animation.cancel();
  }, [seen, quiet, delay]);
  return (
    <p ref={ref} className={className}>
      {children}
    </p>
  );
}
