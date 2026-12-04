import { useEffect, useRef } from 'react';
import { useInView } from 'framer-motion';
import { motionTiming, useQuietMotion } from './settings';

const alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ/<>+';

export default function TextScramble({ children }) {
  const output = useRef(null);
  const seen = useInView(output, { once: true });
  const quiet = useQuietMotion();
  useEffect(() => {
    if (!seen || quiet) return;
    const letters = Array.from(output.current.children);
    const start = performance.now();
    const timer = setInterval(() => {
      const position = (performance.now() - start) / (motionTiming.reveal * 1000);
      letters.forEach((el, i) => {
        const resolved = i < position * letters.length;
        const char = children[i];
        el.textContent =
          resolved || /\s/.test(char)
            ? char
            : alphabet[Math.floor(Math.random() * alphabet.length)];
        el.dataset.resolved = resolved;
      });
      if (position >= 1) clearInterval(timer);
    }, 42);
    return () => {
      clearInterval(timer);
      letters.forEach((el, i) => {
        el.textContent = children[i];
      });
    };
  }, [children, quiet, seen]);
  return (
    <span className="decode">
      <span className="decode-source">{children}</span>
      <span className="decode-ink" ref={output} aria-hidden="true">
        {Array.from(children, (c, i) => (
          <span key={i}>{c}</span>
        ))}
      </span>
    </span>
  );
}
