import { cloneElement } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

import { motionTiming, useFineMotion } from '../../motion/settings';

export default function Magnetic({ children, range = 50, speed = 0.2 }) {
  const x = useMotionValue(0),
    y = useMotionValue(0);
  const springX = useSpring(x, motionTiming.spring);
  const springY = useSpring(y, motionTiming.spring);
  const enabled = useFineMotion();
  function follow(e) {
    if (!enabled || e.pointerType !== 'mouse') return;
    const box = e.currentTarget.getBoundingClientRect();
    const dx = e.clientX - box.left - box.width / 2,
      dy = e.clientY - box.top - box.height / 2;
    const inside = Math.hypot(dx, dy) < range;
    x.set(inside ? dx * speed : 0);
    y.set(inside ? dy * speed : 0);
  }
  return (
    <div
      className="magnetic-target"
      onPointerMove={follow}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
      style={{ display: 'inline-block' }}
    >
      {cloneElement(
        children,
        {},
        <motion.span
          className="magnetic-ink"
          whileTap={enabled ? { scale: 0.97 } : undefined}
          style={{ x: enabled ? springX : 0, y: enabled ? springY : 0 }}
        >
          {children.props.children}
        </motion.span>
      )}
    </div>
  );
}
