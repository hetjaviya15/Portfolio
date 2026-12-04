import { sectionLabel } from '../../data/socialLinks';
import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { FiArrowLeft, FiArrowRight, FiArrowUpRight } from 'react-icons/fi';
import { featuredProjects } from '../../data/projects';
import SectionHeading from '../shared/SectionHeading';
import ProjectCard from './ProjectCard';
const ProjectArchive = lazy(() => import('./ProjectArchive'));
import './Projects.css';

const pinQuery =
  '(min-width: 901px) and (min-height: 660px) and (prefers-reduced-motion: no-preference)';
const last = featuredProjects.length;

function nearestPanel(stops, left) {
  return stops.reduce(
    (best, stop, i, all) => (Math.abs(stop - left) < Math.abs(all[best] - left) ? i : best),
    0
  );
}

function HorizontalProjectTrack({ openArchive }) {
  const section = useRef(null),
    viewport = useRef(null),
    track = useRef(null);
  const [pinned, setPinned] = useState(() => matchMedia(pinQuery).matches);
  const [distance, setDistance] = useState(0);
  const [index, setIndex] = useState(0);
  const stops = useRef([]);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: section, offset: ['start 70px', 'end end'] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -distance]);
  useEffect(() => {
    const media = matchMedia(pinQuery),
      sync = () => setPinned(media.matches);
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);
  useLayoutEffect(() => {
    const measure = () => {
      const total = Math.max(0, track.current.scrollWidth - viewport.current.clientWidth);
      stops.current = Array.from(track.current.children, (el) => Math.min(el.offsetLeft, total));
      setDistance(total);
      const position = pinned
        ? Math.max(0, 70 - section.current.getBoundingClientRect().top)
        : viewport.current.scrollLeft;
      setIndex(nearestPanel(stops.current, position));
    };
    const observer = new ResizeObserver(measure);
    observer.observe(track.current);
    observer.observe(viewport.current);
    measure();
    return () => observer.disconnect();
  }, [pinned]);
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    if (pinned) {
      section.current.dataset.direction = v < scrollYProgress.getPrevious() ? 'back' : 'forward';
      setIndex(nearestPanel(stops.current, v * distance));
    }
  });
  function jump(next) {
    const left = stops.current[next];
    if (left === undefined) return;
    if (pinned)
      window.scrollTo({
        top: window.scrollY + section.current.getBoundingClientRect().top - 70 + left,
        behavior: 'smooth',
      });
    else if (reduced)
      track.current.children[next]?.scrollIntoView({ block: 'center', behavior: 'instant' });
    else viewport.current.scrollTo({ left, behavior: 'smooth' });
  }
  return (
    <section
      id="projects"
      ref={section}
      className={'exhibition' + (pinned ? ' pinned' : '')}
      style={pinned ? { height: `calc(100dvh - 70px + ${distance}px)` } : undefined}
    >
      <div className="exhibition-stage">
        <div className="container">
          <SectionHeading
            eyebrow={sectionLabel('projects', 'SELECTED WORK')}
            title="Not just code. Real things."
          >
            From a simple idea to something you can actually use.
          </SectionHeading>
          <div
            ref={viewport}
            className="exhibition-window"
            onScroll={() => {
              if (!pinned) setIndex(nearestPanel(stops.current, viewport.current.scrollLeft));
            }}
          >
            <motion.div className="exhibition-track" ref={track} style={{ x: pinned ? x : 0 }}>
              {featuredProjects.map((p, i) => (
                <ProjectCard
                  key={p.id}
                  project={p}
                  onOpen={openArchive}
                  index={i}
                  current={i === index}
                  pinned={pinned}
                  progress={scrollYProgress}
                />
              ))}
              <article
                className={'exhibit see-more' + (index === last ? ' in-view' : '')}
                inert={pinned && index !== last}
              >
                <button onClick={(event) => openArchive('all', event.currentTarget)}>
                  <FiArrowUpRight className="archive-arrow" aria-hidden="true" />
                  <span>More in the making.</span>
                  <strong>See all projects.</strong>
                </button>
              </article>
            </motion.div>
          </div>
          <div className="track-controls">
            <span>{pinned ? 'Scroll to explore' : 'Swipe to explore'}</span>
            <div className="track-line">
              <motion.i
                style={pinned ? { scaleX: scrollYProgress } : { scaleX: (index + 1) / (last + 1) }}
              />
            </div>
            <strong aria-live="polite" aria-atomic="true">
              <motion.span
                key={index}
                initial={{ opacity: 0.4, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
              >
                {String(index + 1).padStart(2, '0')}
              </motion.span>{' '}
              / 04
            </strong>
            <button
              className="round-control"
              disabled={!index}
              onClick={() => jump(index - 1)}
              aria-label="Previous project"
            >
              <FiArrowLeft />
            </button>
            <button
              className="round-control"
              disabled={index === last}
              onClick={() => jump(index + 1)}
              aria-label="Next project"
            >
              <FiArrowRight />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Projects({ navigation }) {
  return (
    <>
      <HorizontalProjectTrack openArchive={navigation.open} />
      <Suspense fallback={null}>
        <AnimatePresence>
          {navigation.route && <ProjectArchive key="work" navigation={navigation} />}
        </AnimatePresence>
      </Suspense>
    </>
  );
}
