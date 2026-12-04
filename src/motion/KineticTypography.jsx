import { useRef } from 'react';
import { motion, useInView, useScroll, useSpring, useTransform, useVelocity } from 'framer-motion';
import { motionTiming, useQuietMotion } from './settings';

const words = 'THINK — CODE — CREATE — REPEAT — ';
export default function KineticTypography() {
  const ref = useRef(null),
    quiet = useQuietMotion(),
    visible = useInView(ref);
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const bounded = useTransform(velocity, [-2500, 0, 2500], [95, 0, -95]);
  const x = useSpring(bounded, { ...motionTiming.spring, stiffness: 105, damping: 24 });
  const reverse = useTransform(x, (v) => -v);
  return (
    <div ref={ref} className="kinetic-strip" aria-hidden="true">
      {[x, reverse].map((shift, i) => (
        <motion.div key={i} style={{ x: quiet || !visible ? 0 : shift }}>
          {words.repeat(6)}
        </motion.div>
      ))}
    </div>
  );
}
