import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  MotionConfig,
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
import Loader from './components/Loader/Loader';
import Intro from './components/Intro/Intro';
import { PointerFollower } from './motion/Surface';
import { toggleAmbientMotion } from './motion/settings';
import useProjectNavigation from './components/Projects/useProjectNavigation';
import { socialLinks } from './data/socialLinks';
import './App.css';

const Workspace = lazy(() => import('./components/Workspace/Workspace'));

export default function App() {
  const reduced = useReducedMotion();
  const [loading, setLoading] = useState(!reduced);
  const finishLoading = useCallback(() => setLoading(false), []);
  const [intro, setIntro] = useState(true);
  const endIntro = useCallback(() => setIntro(false), []);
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
    if (!loading && (reduced || !intro) && window.location.hash)
      document
        .getElementById(window.location.hash.slice(1))
        ?.scrollIntoView({ behavior: 'instant' });
  }, [loading, intro, reduced]);
  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>{loading && <Loader onComplete={finishLoading} />}</AnimatePresence>
      <AnimatePresence>{!loading && !reduced && intro && <Intro onDone={endIntro} />}</AnimatePresence>
      {!loading && (reduced || !intro) && (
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
