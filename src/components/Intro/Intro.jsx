import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import './Intro.css';

const GREETING = "Hi, I'm";
const FULL_NAME = 'Het Javiya';
const TEXT = `${GREETING} ${FULL_NAME}`;
const GREETING_END = GREETING.length + 1;

// Milliseconds.
const START = 350; // let the loader fade away first
const TYPE = 1350;
const HOLD = 550;
const FLIGHT_MS = 1250;
const FLIGHT_EASE = [0.65, 0, 0.35, 1];

export default function Intro({ phase, onReady, onDone }) {
  const [typed, setTyped] = useState(0);
  const [targets, setTargets] = useState(null);
  const [settling, setSettling] = useState(false);
  const greetingRef = useRef(null);
  const nameRef = useRef(null);
  const readyCalled = useRef(false);
  const doneCalled = useRef(false);

  // Block scrolling without toggling html overflow (prevents scrollbar-width layout shift).
  useEffect(() => {
    const block = (e) => e.preventDefault();
    const blockKeys = (e) => {
      if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)) {
        e.preventDefault();
      }
    };
    window.addEventListener('wheel', block, { passive: false });
    window.addEventListener('touchmove', block, { passive: false });
    window.addEventListener('keydown', blockKeys);
    return () => {
      window.removeEventListener('wheel', block);
      window.removeEventListener('touchmove', block);
      window.removeEventListener('keydown', blockKeys);
    };
  }, []);

  // Typewriter sequence.
  useEffect(() => {
    let frame;
    let start;
    function draw(now) {
      start ??= now;
      const time = now - start - START;
      setTyped(Math.round(Math.min(1, Math.max(0, time / TYPE)) * TEXT.length));
      if (time >= TYPE + HOLD) {
        if (!readyCalled.current) {
          readyCalled.current = true;
          onReady();
        }
      } else {
        frame = requestAnimationFrame(draw);
      }
    }
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [onReady]);

  // Measure the exact final Hero heading spans once the home page mounts behind the intro.
  useLayoutEffect(() => {
    if (phase !== 'moving' || targets) return;
    let cancelled = false;

    function measure() {
      if (cancelled) return;
      const greetingFrom = greetingRef.current;
      const nameFrom = nameRef.current;
      const greetingTo = document.querySelector('[data-intro-target="greeting"]');
      const nameTo = document.querySelector('[data-intro-target="name"]');

      if (!greetingFrom || !nameFrom || !greetingTo || !nameTo) {
        onDone();
        return;
      }

      const calcDelta = (fromEl, toEl) => {
        const fromRect = fromEl.getBoundingClientRect();
        const toRect = toEl.getBoundingClientRect();
        return {
          x: toRect.left - fromRect.left,
          y: toRect.top - fromRect.top,
          scaleX: fromRect.width > 0 ? toRect.width / fromRect.width : 1,
          scaleY: fromRect.height > 0 ? toRect.height / fromRect.height : 1,
        };
      };

      setTargets({
        greeting: calcDelta(greetingFrom, greetingTo),
        name: calcDelta(nameFrom, nameTo),
      });
    }

    const raf = requestAnimationFrame(() => requestAnimationFrame(measure));
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };
  }, [phase, targets, onDone]);

  // Measure and correct any subpixel difference before revealing the Hero headline.
  useEffect(() => {
    if (!targets) return;
    const finish = () => {
      if (!doneCalled.current) {
        doneCalled.current = true;
        onDone();
      }
    };
    if (settling) {
      const timer = setTimeout(finish, 190);
      return () => clearTimeout(timer);
    }

    const timer = setTimeout(() => {
      const correct = (fromEl, toEl, delta) => {
        const from = fromEl.getBoundingClientRect();
        const to = toEl.getBoundingClientRect();
        if (Math.abs(to.left - from.left) < 0.25 && Math.abs(to.top - from.top) < 0.25 &&
          Math.abs(to.width - from.width) < 0.25 && Math.abs(to.height - from.height) < 0.25)
          return delta;
        return {
          x: delta.x + to.left - from.left,
          y: delta.y + to.top - from.top,
          scaleX: delta.scaleX * (from.width > 0 ? to.width / from.width : 1),
          scaleY: delta.scaleY * (from.height > 0 ? to.height / from.height : 1),
        };
      };
      const greetingTo = document.querySelector('[data-intro-target="greeting"]');
      const nameTo = document.querySelector('[data-intro-target="name"]');
      if (!greetingRef.current || !nameRef.current || !greetingTo || !nameTo) {
        finish();
        return;
      }
      const greeting = correct(greetingRef.current, greetingTo, targets.greeting);
      const name = correct(nameRef.current, nameTo, targets.name);
      if (greeting === targets.greeting && name === targets.name) finish();
      else {
        setTargets({ greeting, name });
        setSettling(true);
      }
    }, FLIGHT_MS + 50);
    return () => clearTimeout(timer);
  }, [targets, settling, onDone]);

  const moving = Boolean(targets);
  const greetingText = moving ? GREETING : TEXT.slice(0, Math.min(typed, GREETING.length));
  const showSpace = moving || typed >= GREETING_END;
  const nameText = moving ? FULL_NAME : TEXT.slice(GREETING_END, typed);

  return (
    <div className={'intro' + (moving ? ' intro-moving' : '')} aria-hidden={moving || undefined}>
      <motion.div
        className="intro-backdrop"
        aria-hidden="true"
        initial={{ opacity: 1 }}
        animate={{ opacity: moving ? 0 : 1 }}
        transition={{ duration: 0.9, delay: moving ? 0.28 : 0, ease: [0.4, 0, 0.2, 1] }}
      />
      <p className="intro-line" aria-label={TEXT} role="status">
        <motion.span
          ref={greetingRef}
          className="intro-chunk intro-greeting"
          aria-hidden="true"
          initial={false}
          animate={
            moving
              ? {
                  x: targets.greeting.x,
                  y: targets.greeting.y,
                  scaleX: targets.greeting.scaleX,
                  scaleY: targets.greeting.scaleY,
                }
              : { x: 0, y: 0, scaleX: 1, scaleY: 1 }
          }
          transition={{ duration: settling ? 0.18 : FLIGHT_MS / 1000, ease: settling ? [0.2, 0.8, 0.2, 1] : FLIGHT_EASE }}
        >
          {greetingText}
        </motion.span>
        {showSpace && (
          <span className="intro-space" aria-hidden="true">
            {' '}
          </span>
        )}
        <motion.span
          ref={nameRef}
          className="intro-chunk intro-highlight"
          aria-hidden="true"
          initial={false}
          animate={
            moving
              ? {
                  x: targets.name.x,
                  y: targets.name.y,
                  scaleX: targets.name.scaleX,
                  scaleY: targets.name.scaleY,
                }
              : { x: 0, y: 0, scaleX: 1, scaleY: 1 }
          }
          transition={{ duration: settling ? 0.18 : FLIGHT_MS / 1000, ease: settling ? [0.2, 0.8, 0.2, 1] : FLIGHT_EASE }}
        >
          {nameText}
          <motion.i
            className="intro-cursor"
            aria-hidden="true"
            initial={{ opacity: 1, scale: 1 }}
            animate={
              moving
                ? { opacity: [1, 1, 0], scaleY: [1, 0.55, 0], borderRadius: ['0px', '99px', '99px'] }
                : { opacity: 1, scaleY: 1, borderRadius: '0px' }
            }
            transition={{
              duration: moving ? FLIGHT_MS / 1000 : 0.18,
              times: moving ? [0, 0.72, 1] : undefined,
              ease: [0.4, 0, 0.2, 1],
            }}
          />
        </motion.span>
      </p>
    </div>
  );
}
