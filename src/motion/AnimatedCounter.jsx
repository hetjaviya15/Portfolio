import { motion } from 'framer-motion';
import { motionTiming, useQuietMotion } from './settings';

export default function AnimatedCounter({ value }) {
  const quiet = useQuietMotion();
  if (typeof value !== 'number') return <span>{value}</span>;
  const formatted = Math.round(value).toLocaleString();
  if (quiet) return <span>{formatted}</span>;
  return (
    <span className="rolling-number">
      <span className="motion-sr">{formatted}</span>
      <span aria-hidden="true">
        {Array.from(formatted, (char, i) =>
          /\d/.test(char) ? (
            <span key={i} className="digit-window">
              <motion.span
                initial={{ y: '0em' }}
                whileInView={{ y: -Number(char) + 'em' }}
                viewport={{ once: true }}
                transition={{
                  duration: motionTiming.section,
                  delay: Math.min(i, 5) * 0.035,
                  ease: motionTiming.ease,
                }}
              >
                {Array.from('0123456789', (digit) => (
                  <span key={digit}>{digit}</span>
                ))}
              </motion.span>
            </span>
          ) : (
            char
          )
        )}
      </span>
    </span>
  );
}
