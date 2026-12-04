import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  MotionConfig,
  motion,
  animate,
  useMotionValue,
  useTransform,
  useMotionValueEvent,
  useReducedMotion,
} from 'framer-motion';
import { keyboardPlatform } from './components/Navbar/platform';
import Navbar from './components/Navbar/Navbar';
import Hero from './components/Hero/Hero';
import About from './components/About/About';
import Skills from './components/Skills/Skills';
import Projects from './components/Projects/Projects';
import Journey from './components/Journey/Journey';
import Contact from './components/Contact/Contact';
import Footer from './components/Footer/Footer';
import { PointerFollower } from './motion/Surface';
import { motionTiming, toggleAmbientMotion } from './motion/settings';
import TextScramble from './motion/TextScramble';
import useProjectNavigation from './components/Projects/useProjectNavigation';
import { socialLinks } from './data/socialLinks';
import './App.css';

const Workspace = lazy(() => import('./components/Workspace/Workspace'));

const messages = [
  'Waking up the pixels...',
  'Connecting logic with creativity...',
  'Turning ideas into interfaces...',
  'Hello, curious human.',
];

function Loader({ onComplete }) {
  const progress = useMotionValue(0);
  const percent = useTransform(progress, (n) => Math.floor(n * 100) + '%');
  const [messageIndex, setMessageIndex] = useState(0);
  const step = useTransform(progress, (n) => Math.min(3, Math.floor(n * 4)));
  useMotionValueEvent(step, 'change', setMessageIndex);
  useEffect(() => {
    let mounted = true;
    const intro = animate(progress, .92, { duration: 2, ease: 'easeInOut' });
    let finish;
    async function ready() {
      await intro;
      if (!mounted) return;
      finish = animate(progress, 1, { duration: .45, onComplete: () => onComplete(false) });
    }
    if (document.readyState === 'complete') ready();
    else window.addEventListener('load', ready, { once: true });
    return () => {
      mounted = false;
      window.removeEventListener('load', ready);
      intro.stop();
      finish?.stop();
    };
  }, [onComplete, progress]);
  const message = messages[messageIndex];
  return (
    <motion.div
      className="loader-screen"
      role="status"
      aria-label="Opening portfolio"
      initial={{ clipPath: 'inset(0% 0 0 0)' }}
      exit={{ clipPath: 'inset(100% 0 0% 0)' }}
      transition={{ duration: motionTiming.reveal, ease: motionTiming.ease }}
    >
      <motion.div className="loader-content" exit={{ y: -8, opacity: 0 }}>
        <motion.div
          className="loader-logo"
          initial={{ opacity: 0.4, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.36 }}
        >
          Het<span>.</span>
        </motion.div>
        <div className="load-meter">
          <div className="loader-bar-bg">
            <motion.div className="loader-bar-fill" style={{ scaleX: progress }} />
          </div>
          <motion.small>{percent}</motion.small>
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
      </motion.div>
      <div className="loader-notes">
        <span>BUILT WITH CURIOSITY.</span>
        <span>POWERED BY CODE.</span>
      </div>
    </motion.div>
  );
}

export default function App() {
  const reduced = useReducedMotion();
  const [loading, setLoading] = useState(!reduced);
  const navigation = useProjectNavigation();
  const [workspace, setWorkspace] = useState(null);
  const [opener, setOpener] = useState(null);
  const pending = useRef(null);
  const launch = useCallback((mode, trigger = document.activeElement) => {
    setOpener(trigger);
    setWorkspace(mode);
  }, []);
  const workspaceClosed = useCallback(() => {
    const action = pending.current;
    pending.current = null;
    action?.();
  }, []);
  function command(id) {
    if (id === 'terminal') {
      setWorkspace('terminal');
      return;
    }
    if (id === 'motion') {
      toggleAmbientMotion();
    } else if (id === 'github' || id === 'linkedin') {
      window.open(socialLinks[id], '_blank', 'noopener,noreferrer');
    } else if (id === 'archive') {
      pending.current = () => navigation.open('all', opener);
    } else {
      const navigate = () => {
        const target = document.getElementById(id);
        if (!target) return;
        history.pushState(null, '', '#' + id);
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
        target.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' });
      };
      pending.current = () => {
        if (navigation.route) {
          navigation.afterExit.current = navigate;
          navigation.close(true);
        } else navigate();
      };
    }
    setWorkspace(null);
  }
  useEffect(() => {
    const title = document.title;
    const visibility = () => {
      document.title = document.hidden ? 'Keep exploring | Het.' : title;
    };
    document.addEventListener('visibilitychange', visibility);
    return () => {
      document.removeEventListener('visibilitychange', visibility);
      document.title = title;
    };
  }, []);
  useEffect(() => {
    function shortcut(e) {
      const platform = keyboardPlatform();
      const modifier = platform === 'mac' ? e.metaKey : platform === 'pc' ? e.ctrlKey : e.metaKey || e.ctrlKey;
      if (
        !modifier || e.repeat ||
        e.altKey ||
        e.shiftKey ||
        e.key.toLowerCase() !== 'k' ||
        e.isComposing
      )
        return;
      if (
        e.target.closest?.('input, textarea, select, [contenteditable=true]') &&
        workspace !== 'palette'
      )
        return;
      e.preventDefault();
      if (workspace === 'palette') setWorkspace(null);
      else if (workspace) setWorkspace('palette');
      else launch('palette');
    }
    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  }, [launch, workspace]);
  useEffect(() => {
    if (!loading && window.location.hash)
      document
        .getElementById(window.location.hash.slice(1))
        ?.scrollIntoView({ behavior: 'instant' });
  }, [loading]);
  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>{loading && <Loader onComplete={setLoading} />}</AnimatePresence>
      {!loading && (
        <div className="app-wrapper">
          <a className="skip-link" href="#main">
            Skip to content
          </a>
          <Navbar launch={launch} />
          <main id="main">
            <Hero />
            <About />
            <Skills />
            <Projects navigation={navigation} />
            <Journey />
            <Contact />
          </main>
          <Footer launch={launch} />
          <Suspense fallback={null}>
            <AnimatePresence mode="wait">
              {workspace && (
                <Workspace
                  key={workspace}
                  mode={workspace}
                  opener={opener}
                  onClose={() => setWorkspace(null)}
                  onCommand={command}
                  afterClose={workspaceClosed}
                />
              )}
            </AnimatePresence>
          </Suspense>
          <PointerFollower />
        </div>
      )}
    </MotionConfig>
  );
}
