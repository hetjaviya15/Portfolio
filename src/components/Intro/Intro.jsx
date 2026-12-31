import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import './Intro.css';

const NAME = "Hi, I'm Het Javiya";
const GREETING_LENGTH = "Hi, I'm ".length;
// Milliseconds.
const START = 400; // let the loader fade away first
const TYPE = 1400;
const HOLD = 900;

export default function Intro({ onDone }) {
  const [typed, setTyped] = useState(0);

  useEffect(() => {
    let frame;
    let start;
    function draw(now) {
      start ??= now;
      const time = now - start - START;
      setTyped(Math.round(Math.min(1, Math.max(0, time / TYPE)) * NAME.length));
      if (time >= TYPE + HOLD) onDone();
      else frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [onDone]);

  return (
    <motion.div
      className="intro"
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
    >
      <motion.p
        aria-label={NAME}
        role="status"
        exit={{ scale: 1.6, opacity: 0 }}
        transition={{ duration: 0.6 }}
      >
        <span aria-hidden="true">{NAME.slice(0, Math.min(typed, GREETING_LENGTH))}</span>
        <span className="intro-highlight" aria-hidden="true">
          {NAME.slice(GREETING_LENGTH, typed)}
        </span>
        <i aria-hidden="true" />
      </motion.p>
    </motion.div>
  );
}
