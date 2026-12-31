import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import TextScramble from '../../motion/TextScramble';
import { motionTiming } from '../../motion/settings';
import portrait from '../../assets/profile/profile-portrait.webp';
import mobilePortrait from '../../assets/profile/profile-mobile.webp';

const messages = [
  'Waking up the pixels...',
  'Connecting logic with creativity...',
  'Turning ideas into interfaces...',
  'Hello, curious human.',
];

// Milliseconds.
const DROP_AT = 300;
const DROP = 600;
const ROLL = 1600; // fastest full roll
const SLOW_ASSETS = 3500; // stop waiting for assets after this
const HOP = 350;
const GROW = 700;

const clamp = (n) => Math.min(1, Math.max(0, n));
const mix = (a, b, t) => a + (b - a) * t;
const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const bounce = (t) =>
  t < 0.7 ? (t / 0.7) ** 2 : 1 - Math.sin(((t - 0.7) / 0.3) * Math.PI) * 0.16;

function preload(src) {
  const image = new Image();
  image.src = src;
  return image.decode();
}

export default function Loader({ onComplete }) {
  const screen = useRef(null);
  const period = useRef(null);
  const bar = useRef(null);
  const fill = useRef(null);
  const percent = useRef(null);
  const dot = useRef(null);
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const mobile = window.matchMedia('(max-width: 768px)').matches;
    const assets = [document.fonts.ready, preload(mobile ? mobilePortrait : portrait)];
    let loaded = 0;
    assets.forEach((asset) =>
      asset
        .catch(() => {})
        .then(() => {
          loaded += 1 / assets.length;
        })
    );

    let frame;
    let start;
    let last;
    let progress = 0;
    let rolledAt;

    function draw(now) {
      start ??= now;
      const time = now - start;
      const delta = now - (last ?? now);
      last = now;

      const box = screen.current.getBoundingClientRect();
      const glyph = period.current.getBoundingClientRect();
      const track = bar.current.getBoundingClientRect();
      // Where the "." of the logo sits, and the two ends of the bar.
      const home = {
        x: glyph.left - box.left + glyph.width / 2,
        y: glyph.top - box.top + glyph.height * 0.72,
        r: glyph.height * 0.085,
      };
      const rail = {
        x: track.left - box.left,
        y: track.top - box.top + track.height / 2 - 6,
      };

      let x = home.x;
      let y = home.y;
      let r = home.r;

      if (time >= DROP_AT) {
        period.current.style.opacity = 0;
        const t = clamp((time - DROP_AT) / DROP);
        x = mix(home.x, rail.x, t);
        y = mix(home.y, rail.y, bounce(t));
        r = mix(home.r, 6, t);
      }

      if (time >= DROP_AT + DROP) {
        const slow = time >= SLOW_ASSETS;
        const target = slow ? 1 : loaded;
        const step = delta / (slow ? 400 : ROLL);
        progress = Math.max(progress, Math.min(target, progress + step));
        x = rail.x + track.width * progress;
        y = rail.y;
        if (progress >= 0.999) rolledAt ??= now;
      }

      fill.current.style.transform = `scaleX(${progress})`;
      percent.current.textContent = `${Math.floor(progress * 100 + 0.1)}%`;
      setMessageIndex(Math.min(3, Math.floor(progress * 4)));

      let color = 'var(--accent-blue)';
      let finished = false;
      if (rolledAt !== undefined) {
        const hop = clamp((now - rolledAt) / HOP);
        const grow = clamp((now - rolledAt - HOP) / GROW);
        const centre = { x: box.width / 2, y: box.height / 2 };
        x = mix(rail.x + track.width, centre.x, easeInOut(hop));
        y = mix(rail.y, centre.y, easeInOut(hop)) - Math.sin(hop * Math.PI) * 40;
        r = mix(6, Math.hypot(box.width, box.height) / 2 + 2, grow ** 3);
        color = `color-mix(in srgb, var(--bg-primary) ${clamp(grow * 2.5) * 100}%, var(--accent-blue))`;
        finished = grow >= 1;
      }

      dot.current.style.opacity = time >= DROP_AT ? 1 : 0;
      dot.current.style.clipPath = `circle(${r}px at ${x}px ${y}px)`;
      dot.current.style.backgroundColor = color;

      if (finished) onComplete();
      else frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [onComplete]);

  const message = messages[messageIndex];
  return (
    <motion.div
      ref={screen}
      className="loader-screen"
      role="status"
      aria-label="Opening portfolio"
      exit={{ opacity: 0 }}
      transition={{ duration: motionTiming.reveal, ease: motionTiming.ease }}
    >
      <div className="loader-content">
        <motion.div
          className="loader-logo"
          initial={{ opacity: 0.4 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.36 }}
        >
          Het<span ref={period}>.</span>
        </motion.div>
        <div className="load-meter">
          <div className="loader-bar-bg" ref={bar}>
            <div className="loader-bar-fill" ref={fill} style={{ transform: 'scaleX(0)' }} />
          </div>
          <small ref={percent}>0%</small>
        </div>
        <div className="loader-subtitle">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={message}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '-100%' }}
              transition={{ duration: 0.16 }}
            >
              <TextScramble>{message}</TextScramble>
            </motion.span>
          </AnimatePresence>
        </div>
      </div>
      <div className="loader-notes">
        <span>BUILT WITH CURIOSITY.</span>
        <span>POWERED BY CODE.</span>
      </div>
      <div className="loader-dot" ref={dot} aria-hidden="true" />
    </motion.div>
  );
}
