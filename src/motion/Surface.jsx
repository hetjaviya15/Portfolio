import { useEffect, useRef } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { motionTiming, useFineMotion, useQuietMotion } from './settings';
import './motion.css';

export function TiltCard({ className = '', children, degrees = 3, enabled = true, ...props }) {
  const fine = useFineMotion();
  const bounds = useRef(null);
  const pitch = useMotionValue(0),
    yaw = useMotionValue(0);
  const rotateX = useSpring(pitch, motionTiming.spring),
    rotateY = useSpring(yaw, motionTiming.spring);
  const lightX = useMotionValue('50%'),
    lightY = useMotionValue('50%');
  const active = enabled && fine;
  function reset() {
    bounds.current = null;
    pitch.set(0);
    yaw.set(0);
  }
  function follow(e) {
    if (!active || e.pointerType !== 'mouse') return;
    const box = (bounds.current ??= e.currentTarget.getBoundingClientRect());
    const nx = Math.max(0, Math.min(1, (e.clientX - box.left) / box.width));
    const ny = Math.max(0, Math.min(1, (e.clientY - box.top) / box.height));
    pitch.set((0.5 - ny) * 2 * degrees);
    yaw.set((nx - 0.5) * 2 * degrees);
    lightX.set(nx * 100 + '%');
    lightY.set(ny * 100 + '%');
  }
  return (
    <motion.div
      {...props}
      className={'motion-surface ' + className}
      data-reactive={active || undefined}
      onPointerMove={follow}
      onPointerLeave={reset}
      onPointerCancel={reset}
      style={{
        rotateX: active ? rotateX : 0,
        rotateY: active ? rotateY : 0,
        transformPerspective: 950,
        '--shine-x': lightX,
        '--shine-y': lightY,
      }}
    >
      {children}
      <i className="surface-light" aria-hidden="true" />
    </motion.div>
  );
}

function DesktopRing() {
  const ring = useRef(null),
    x = useMotionValue(-100),
    y = useMotionValue(-100);
  const sx = useSpring(x, motionTiming.spring),
    sy = useSpring(y, motionTiming.spring);
  useEffect(() => {
    const el = ring.current;
    const hide = () => {
      el.removeAttribute('data-show');
    };
    function move(e) {
      if (
        e.pointerType !== 'mouse' ||
        !e.target.closest ||
        e.target.closest('input,textarea,select,dialog')
      ) {
        hide();
        return;
      }
      if (!el.hasAttribute('data-show')) {
        sx.jump(e.clientX);
        sy.jump(e.clientY);
      }
      x.set(e.clientX);
      y.set(e.clientY);
      const target = e.target;
      const context =
        target.closest('[data-cursor]')?.dataset.cursor ||
        (target.closest('.station button')
          ? 'technology'
          : target.closest('.magnetic-target')
            ? 'magnetic'
            : target.closest('a[target="_blank"]')
              ? 'external'
              : target.closest('img')
                ? 'image'
                : target.closest('p,h1,h2,h3')
                  ? 'text'
                  : 'default');
      if (el.dataset.context !== context) el.dataset.context = context;
      const grid = target.closest('.contact-letter');
      if (grid) {
        const box = grid.getBoundingClientRect();
        grid.style.setProperty('--grid-x', e.clientX - box.left + 'px');
        grid.style.setProperty('--grid-y', e.clientY - box.top + 'px');
      }
      el.dataset.show = '';
      el.toggleAttribute('data-link', !!e.target.closest('a,button,[role=button]'));
    }
    document.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', hide);
    document.addEventListener('keydown', hide);
    window.addEventListener('blur', hide);
    return () => {
      document.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', hide);
      document.removeEventListener('keydown', hide);
      window.removeEventListener('blur', hide);
    };
  }, [x, y, sx, sy]);
  return (
    <motion.div ref={ring} aria-hidden="true" className="pointer-ring" style={{ x: sx, y: sy }}>
      <i />
      <span>VIEW PROJECT ↗</span>
    </motion.div>
  );
}
export function PointerFollower() {
  return useFineMotion() ? <DesktopRing /> : null;
}

export function SectionTransition({ className = '' }) {
  const quiet = useQuietMotion();
  return (
    <motion.div
      aria-hidden="true"
      className={'motion-divider ' + className}
      initial={quiet ? false : { scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true }}
      transition={{ duration: motionTiming.section, ease: motionTiming.ease }}
    />
  );
}
