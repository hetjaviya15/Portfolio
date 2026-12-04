import TextScramble from '../../motion/TextScramble';
import { motion } from 'framer-motion';

import { motionTiming, useQuietMotion } from '../../motion/settings';

export function AnimatedText({ children, delay = 0 }) {
  const reduced = useQuietMotion();
  return (
    <span className="text-mask">
      <motion.span
        initial={reduced ? false : { y: '95%', filter: 'blur(2px)' }}
        whileInView={{ y: 0, filter: 'blur(0px)' }}
        viewport={{ once: true }}
        transition={{
          duration: motionTiming.reveal,
          ease: motionTiming.ease,
          delay: reduced ? 0 : delay,
        }}
      >
        {children}
      </motion.span>
    </span>
  );
}

export function ChapterLabel({ children }) {
  const quiet = useQuietMotion();
  const [number, label] = children.split(' / ');
  return (
    <>
      <span className="section-digit-mask">
        <motion.span
          initial={quiet ? false : { y: '95%' }}
          whileInView={{ y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: motionTiming.reveal, ease: motionTiming.ease }}
        >
          {number}
        </motion.span>
      </span>
      {' / '}
      <TextScramble>{label}</TextScramble>
    </>
  );
}

export default function SectionHeading({ eyebrow, title, children }) {
  return (
    <header className="editorial-heading">
      <motion.div
        className="eyebrow"
        initial={{ opacity: 0.45, x: -5 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
      >
        <ChapterLabel>{eyebrow}</ChapterLabel>
      </motion.div>
      <h2>
        <AnimatedText>{title}</AnimatedText>
      </h2>
      {children && <p>{children}</p>}
    </header>
  );
}
