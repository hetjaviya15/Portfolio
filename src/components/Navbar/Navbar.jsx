import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useAnimationControls, useReducedMotion, useScroll } from 'framer-motion';
import { FiSearch, FiTerminal } from 'react-icons/fi';
import { keyboardPlatform } from './platform';
import { navLinks } from '../../data/socialLinks';
import { motionTiming, usePanelMotion } from '../../motion/settings';
import './Navbar.css';

function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  return (
    <motion.div aria-hidden="true" className="site-progress" style={{ scaleX: scrollYProgress }} />
  );
}

const chapters = [
  'THE BEGINNING',
  'BEHIND THE CODE',
  'THE TOOLKIT',
  'IDEAS INTO REALITY',
  'ALWAYS IMPROVING',
  'THE NEXT CONVERSATION',
];
function ChapterRail({ active }) {
  const index = navLinks.findIndex(([, id]) => id === active);
  const { scrollYProgress } = useScroll();
  return (
    <nav className="chapter-rail" data-dark={active === 'projects'} aria-label="Chapter navigation">
      <div className="chapter-ticks">
        <i className="chapter-meter">
          <motion.i style={{ scaleY: scrollYProgress }} />
        </i>
        {navLinks.map(([label, id]) => (
          <a
            key={id}
            href={'#' + id}
            aria-label={label}
            title={label}
            aria-current={active === id ? 'location' : undefined}
          >
            {active === id && <motion.i layoutId="chapter-dot" />}
          </a>
        ))}
      </div>
      <div className="chapter-label">
        <motion.span
          key={active}
          initial={{ y: '90%', opacity: 0.1 }}
          animate={{ y: 0, opacity: 1 }}
        >
          {String(index + 1).padStart(2, '0')} / {chapters[index]}
        </motion.span>
      </div>
    </nav>
  );
}

const revealEase = [0.2, 0.8, 0.2, 1];

function HoverPill({ target, reduced }) {
  const controls = useAnimationControls();
  const previousLeft = useRef(null);

  useLayoutEffect(() => {
    if (!target) {
      controls.start({ opacity: 0, scaleX: reduced ? 1 : 0.8, transition: { duration: reduced ? 0 : 0.16 } });
      return;
    }

    const item = target.parentElement;
    const left = item.offsetLeft;
    const originX = previousLeft.current !== null && left < previousLeft.current ? 1 : 0;
    previousLeft.current = left;
    const place = () => controls.set({ x: item.offsetLeft, width: item.offsetWidth });
    place();
    controls.set({ originX, opacity: reduced ? 1 : 0.35, scaleX: reduced ? 1 : 0.04 });
    controls.start({ opacity: 1, scaleX: 1, transition: { duration: reduced ? 0 : 0.32, ease: revealEase } });
    const observer = new ResizeObserver(place);
    for (const sibling of item.parentElement.children) {
      if (sibling.classList.contains('nav-item')) observer.observe(sibling);
    }
    return () => observer.disconnect();
  }, [target, controls, reduced]);

  return <motion.li aria-hidden="true" role="presentation" className="nav-hover-pill"
    initial={{ opacity: 0 }} animate={controls} />;
}

export default function Navbar({ launch }) {
  const [active, setActive] = useState('home');
  const reduced = useReducedMotion();
  const [hoverLink, setHoverLink] = useState(null);
  const [focusLink, setFocusLink] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const menuMotion = usePanelMotion(-10);
  const [open, setOpen] = useState(false);
  const [terminalTipDismissed, setTerminalTipDismissed] = useState(false);
  const nav = useRef(null);
  const platform = keyboardPlatform();
  const shortcut = platform === 'mac' ? '⌘ K' : platform === 'mobile' ? '' : 'Ctrl K';
  const toggle = useRef(null);
  const destination = useRef(null);
  function selectSection(event, id) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    destination.current = id;
    setActive(id);
    setOpen(false);
  }
  useEffect(() => {
    const sections = navLinks.map(([, id]) => document.getElementById(id));
    let frame = 0;
    let settleTimer;
    function finishNavigation() {
      destination.current = null;
      schedule();
    }
    function update() {
      frame = 0;
      const readingLine = Math.max(95, Math.min(window.innerHeight * 0.38, 320));
      const current = sections.findLast(
        (section) => section?.getBoundingClientRect().top <= readingLine
      );
      const id = current?.id || 'home';
      if (id === destination.current) destination.current = null;
      if (!destination.current) setActive(id);
      setScrolled(window.scrollY > 20);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    function onScroll() {
      schedule();
      if (destination.current) {
        clearTimeout(settleTimer);
        settleTimer = setTimeout(finishNavigation, 180);
      }
    }
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      clearTimeout(settleTimer);
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', schedule);
    };
  }, []);
  useEffect(() => {
    if (!open) return;
    const observer = new ResizeObserver(() => {
      if (!toggle.current?.getClientRects().length) setOpen(false);
    });
    observer.observe(nav.current);
    const outside = e => { if (!nav.current.contains(e.target)) setOpen(false); };
    document.addEventListener('pointerdown', outside);
    const close = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
        toggle.current?.focus();
      }
    };

    window.addEventListener('keydown', close);
    return () => {
      observer.disconnect();
      document.removeEventListener('pointerdown', outside);
      window.removeEventListener('keydown', close);
    };
  }, [open]);
  const links = (mobile) =>
    navLinks.map(([name, id], i) => (
      <motion.li
        key={id}
        className="nav-item"
        initial={{ opacity: 0, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: (mobile ? 0 : 0.08) + i * 0.04, duration: motionTiming.micro }}
      >
        <a
          href={'#' + id}
          aria-current={active === id ? 'location' : undefined}
          onPointerEnter={mobile ? undefined : e => {
            if (e.pointerType !== 'touch' && window.matchMedia('(any-hover: hover)').matches)
              setHoverLink(e.currentTarget);
          }}
          onFocus={mobile ? undefined : e => {
            if (e.currentTarget.matches(':focus-visible')) {
              setHoverLink(null);
              setFocusLink(e.currentTarget);
            }
          }}
          onBlur={mobile ? undefined : () => setFocusLink(null)}
          onClick={e => selectSection(e, id)}
          className={`${mobile ? 'mobile-nav-link-item' : 'nav-link'} ${
            active === id ? 'active' : ''
          }`}
        >
          <span className="nav-link-label">{name}</span>
          {!mobile && active === id && (
            <motion.span initial={{ opacity: reduced ? 1 : 0.4 }} animate={{ opacity: 1 }} transition={{ duration: reduced ? 0 : 0.2 }} className="nav-active-indicator" />
          )}
        </a>
      </motion.li>
    ));
  return (
    <>
      <motion.nav ref={nav}
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: motionTiming.reveal, ease: motionTiming.ease }}
        className={`navbar ${scrolled || open ? 'scrolled' : ''}`}
        aria-label="Main navigation"
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
        }}
      >
        <div className="navbar-container container">
          <a href="#home" className="navbar-logo" onClick={e => selectSection(e, 'home')}>
            Het<span>.</span>
          </a>
          <ul className="navbar-links" onPointerLeave={() => setHoverLink(null)}>
            <HoverPill target={hoverLink || focusLink} reduced={reduced} />
            {links(false)}
          </ul>
          <div className="navbar-tools">
            <button className="palette-trigger" aria-label="Open command palette" aria-haspopup="dialog"
              onClick={e => { setOpen(false); launch('palette', e.currentTarget); }}>
              <FiSearch aria-hidden="true"/><span className="control-label">Search anything...</span>
              {shortcut && <kbd>{shortcut}</kbd>}
              <span className="nav-tip" aria-hidden="true">Search anything{shortcut && <span className="tip-shortcut"> — {shortcut}</span>}</span>
            </button>
            <button className="nav-terminal" aria-labelledby="nav-terminal-tip" aria-haspopup="dialog"
              data-tip-dismissed={terminalTipDismissed}
              onPointerMove={e => {
                if (terminalTipDismissed && e.pointerType !== 'touch') setTerminalTipDismissed(false);
              }}
              onKeyDown={e => {
                if (e.key === 'Tab') setTerminalTipDismissed(false);
              }}
              onClick={e => {
                setTerminalTipDismissed(true);
                setOpen(false);
                launch('terminal', e.currentTarget);
              }}>
              <FiTerminal aria-hidden="true"/>
              <span className="nav-tip" id="nav-terminal-tip" role="tooltip">Open Developer Terminal</span>
            </button>
            <button
              ref={toggle}
              className={`navbar-burger ${open ? 'open' : ''}`}
              aria-expanded={open}
              aria-controls="mobile-links"
              aria-label="Toggle navigation menu"
              onClick={() => setOpen(!open)}
            >
              {[1, 2, 3].map((n) => (
                <span key={n} className={'burger-line line-' + n} />
              ))}
            </button>
          </div>
        </div>
        <AnimatePresence>
          {open && (
            <motion.ul
              id="mobile-links"
              className="mobile-nav-links"
              {...menuMotion}
            >
              {links(true)}
            </motion.ul>
          )}
        </AnimatePresence>
        <div className="progress-clip"><ScrollProgress /></div>
      </motion.nav>
      <ChapterRail active={active} />
    </>
  );
}
