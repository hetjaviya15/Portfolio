import { useState, useEffect, useRef } from 'react';
import { motion, useInView, useScroll, useTransform } from 'framer-motion';
import { FaGithub, FaLinkedinIn, FaEnvelope, FaChevronDown, FaDownload } from 'react-icons/fa';
import Magnetic from '../Magnetic/Magnetic';
import Profile from '../../assets/Profile.pdf';
import { sectionLabel, socialLinks } from '../../data/socialLinks';
import DotGrid from './DotGrid';
import { ChapterLabel } from '../shared/SectionHeading';
import CodeEditor from './CodeEditor';
import {
  motionTiming,
  revealItem,
  useQuietMotion,
  useFineMotion,
  useAmbientPaused,
  usePageVisible,
} from '../../motion/settings';
import './Hero.css';

const typingPhrases = [
  'CS & AI Student',
  'Aspiring Software Engineer',
  'AI & ML Enthusiast',
  'Full Stack Web Developer',
];

function RoleText({ reduced, visible }) {
  const [currentPhraseIdx, setCurrentPhraseIdx] = useState(0);
  const [displayText, setDisplayText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (reduced || !visible) return;
    let timer;
    const currentPhrase = typingPhrases[currentPhraseIdx];
    const typingSpeed = isDeleting ? 30 : 80;

    if (!isDeleting && displayText === currentPhrase) {
      // Pause at full text
      timer = setTimeout(() => setIsDeleting(true), 2000);
    } else if (isDeleting && displayText === '') {
      timer = setTimeout(() => {
        setIsDeleting(false);
        setCurrentPhraseIdx((prev) => (prev + 1) % typingPhrases.length);
      }, 50);
    } else {
      timer = setTimeout(() => {
        setDisplayText(
          isDeleting
            ? currentPhrase.substring(0, displayText.length - 1)
            : currentPhrase.substring(0, displayText.length + 1)
        );
      }, typingSpeed);
    }

    return () => clearTimeout(timer);
  }, [displayText, isDeleting, currentPhraseIdx, reduced, visible]);

  const activePhrase = reduced ? typingPhrases[0] : typingPhrases[currentPhraseIdx];
  const article = /^[aeiou]/i.test(activePhrase) ? 'an' : 'a';

  return (
    <>
      I am {article}{' '}
      <span className="typed-text">{reduced ? typingPhrases[0] : displayText}</span>
    </>
  );
}

export default function Hero({ introHandoff = false }) {
  const reduced = useQuietMotion();
  const [skipHeadingReveal] = useState(introHandoff);
  const hero = useRef(null);
  const inView = useInView(hero);
  const pageVisible = usePageVisible();
  const visible = inView && pageVisible;
  const fine = useFineMotion();
  const paused = useAmbientPaused();
  const { scrollYProgress } = useScroll({ target: hero, offset: ['start start', 'end start'] });
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -22]);
  const editorY = useTransform(scrollYProgress, [0, 1], [0, 34]);
  const decorOpacity = useTransform(scrollYProgress, [0, 0.78], [1, 0]);
  const indicatorOpacity = useTransform(scrollYProgress, [0, 0.13], [1, 0]);
  // Entrance animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: motionTiming.stagger,
        delayChildren: skipHeadingReveal ? 0.55 : 0.3,
      },
    },
  };

  const itemVariants = revealItem;

  // Background floating shapes movement
  const shapeVariants = (xRange, yRange, duration) => ({
    animate: {
      x: xRange,
      y: yRange,
      transition: {
        x: { duration, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' },
        y: { duration: duration * 1.2, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' },
      },
    },
  });

  return (
    <section ref={hero} data-moving={visible && !reduced} id="home" className="hero section">
      {/* Dynamic Background shapes */}
      <motion.div
        className="hero-shapes"
        aria-hidden="true"
        style={{ opacity: reduced ? 1 : decorOpacity }}
      >
        {fine && <DotGrid host={hero} active={visible} />}
        <motion.div
          className="shape bubble-1"
          variants={shapeVariants([-20, 20], [-30, 30], 6)}
          animate={visible && !reduced ? 'animate' : { x: 0, y: 0 }}
        />
        <motion.div
          className="shape bubble-2"
          variants={shapeVariants([30, -30], [-20, 20], 8)}
          animate={visible && !reduced ? 'animate' : { x: 0, y: 0 }}
        />
        <motion.div
          className="shape bubble-3"
          variants={shapeVariants([-15, 15], [30, -30], 7)}
          animate={visible && !reduced ? 'animate' : { x: 0, y: 0 }}
        />
      </motion.div>

      <div className="hero-container container">
        <motion.div
          className="hero-content"
          style={{ y: reduced ? 0 : copyY }}
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div className="hero-badge" variants={itemVariants}>
            <span>
              <ChapterLabel>{sectionLabel('home', 'Home')}</ChapterLabel>
            </span>
          </motion.div>

          <motion.h1
            className={'hero-name' + (introHandoff ? ' intro-target-hidden' : '')}
            variants={skipHeadingReveal ? undefined : itemVariants}
          >
            <span className="name-mask">
              <motion.span
                data-intro-target="greeting"
                initial={reduced || skipHeadingReveal ? false : { y: '100%', filter: 'blur(2px)' }}
                animate={{ y: 0, filter: 'blur(0px)' }}
                transition={{ duration: motionTiming.section, delay: 0.2, ease: motionTiming.ease }}
              >
                Hi, I'm
              </motion.span>
            </span>{' '}
            <span className="name-mask">
              <motion.span
                data-intro-target="name"
                className="highlight"
                initial={reduced || skipHeadingReveal ? false : { y: '100%', filter: 'blur(2px)' }}
                animate={{ y: 0, filter: 'blur(0px)' }}
                transition={{
                  duration: motionTiming.section,
                  delay: 0.27,
                  ease: motionTiming.ease,
                }}
              >
                <span className="motion-sr">Het Javiya</span>
                <span aria-hidden="true">
                  {Array.from('Het Javiya', (letter, i) => (
                    <motion.span
                      className="elastic-letter"
                      key={i}
                      whileHover={fine ? { y: -3, rotate: i % 2 ? 2 : -2 } : undefined}
                      transition={motionTiming.spring}
                    >
                      {letter === ' ' ? '\u00a0' : letter}
                    </motion.span>
                  ))}
                </span>
              </motion.span>
            </span>
          </motion.h1>

          <motion.h2
            aria-label="I am a CS and AI student"
            className="hero-subtitle"
            variants={itemVariants}
          >
            <RoleText reduced={reduced || paused} visible={visible} />
            <span className="typed-cursor">|</span>
          </motion.h2>

          <motion.p className="hero-intro" variants={itemVariants}>
            Passionate about problem solving, software development, artificial intelligence, and
            building modern web experiences. Currently exploring the intersection of CS & AI to
            build high-performance systems.
          </motion.p>

          <motion.div className="hero-actions" variants={itemVariants}>
            <Magnetic range={40} speed={0.2}>
              <a className="btn btn-primary" href="#projects">
                View Projects{' '}
                <span className="cta-arrow" aria-hidden="true">
                  ↗
                </span>
              </a>
            </Magnetic>
            <Magnetic range={40} speed={0.2}>
              <a href={Profile} download="Profile.pdf" className="btn btn-secondary btn-icon-gap">
                <FaDownload className="icon-pulse" /> Download Resume
              </a>
            </Magnetic>
            <Magnetic range={40} speed={0.2}>
              <a className="btn btn-tertiary" href="#contact">
                Contact Me
              </a>
            </Magnetic>
          </motion.div>

          {/* Social Links with Magnetic wrappers */}
          <motion.div className="hero-socials" variants={itemVariants}>
            <Magnetic range={30} speed={0.3}>
              <a
                href={socialLinks.github}
                target="_blank"
                rel="noopener noreferrer"
                className="hero-social-icon"
                aria-label="GitHub"
              >
                <FaGithub />
              </a>
            </Magnetic>
            <Magnetic range={30} speed={0.3}>
              <a
                href={socialLinks.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="hero-social-icon"
                aria-label="LinkedIn"
              >
                <FaLinkedinIn />
              </a>
            </Magnetic>
            <Magnetic range={30} speed={0.3}>
              <a
                href={'mailto:' + socialLinks.email}
                className="hero-social-icon"
                aria-label="Email"
              >
                <FaEnvelope />
              </a>
            </Magnetic>
          </motion.div>
        </motion.div>

        {/* Visual Graphic Representation (Profile Card Wrapper) */}
        <motion.div
          className="hero-graphic"
          initial={reduced ? false : { opacity: 0, scale: 0.97, rotate: -1.5 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 60, damping: 15, delay: 0.6 }}
        >
          <div className="graphic-outer-glow" />
          <motion.div className="editor-parallax" style={{ y: reduced ? 0 : editorY }}>
            <div className="editor-float">
              <CodeEditor />
            </div>
          </motion.div>
        </motion.div>
      </div>

      <motion.a
        href="#about"
        className="hero-scroll-indicator"
        style={{ opacity: reduced ? 1 : indicatorOpacity }}
      >
        <span>Scroll to explore</span>
        <motion.div
          animate={{ y: visible && !reduced ? [0, 8, 0] : 0 }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
        >
          <FaChevronDown />
        </motion.div>
      </motion.a>
    </section>
  );
}
