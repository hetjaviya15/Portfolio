import { useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, usePresence } from 'framer-motion';
import { FiArrowLeft, FiSearch, FiX } from 'react-icons/fi';
import { motionTiming, useQuietMotion } from '../../motion/settings';
import PortfolioComparison from './PortfolioComparison';
import useDialog from '../../motion/useDialog';
import AnimatedCounter from '../../motion/AnimatedCounter';
import { projects } from '../../data/projects';
import { ProjectLinks, ProjectTags, ProjectVisual } from './ProjectCard';

const categories = ['All', ...new Set(projects.flatMap((p) => p.categories))];

function ProjectDetail({ project, source, quiet, parentPresent }) {
  const media = useRef(null),
    heading = useRef(null);
  const [present, remove] = usePresence();
  useLayoutEffect(() => {
    const animations = [];
    for (const [el, from] of [
      [media.current, source.current?.media],
      [heading.current, source.current?.heading],
    ]) {
      if (!el || !from?.width || !el.animate || quiet) continue;
      const to = el.getBoundingClientRect();
      if (!to.width || !to.height) continue;
      const scaled = {
        transform: `translate(${from.left - to.left}px,${from.top - to.top}px) scale(${from.width / to.width},${from.height / to.height})`,
        opacity: 0.55,
      };
      const full = { transform: 'none', opacity: 1 };
      animations.push(
        el.animate(present && parentPresent ? [scaled, full] : [full, scaled], {
          duration: present && parentPresent ? 420 : 230,
          easing: 'cubic-bezier(.2,.8,.2,1)',
          fill: present && parentPresent ? 'backwards' : 'forwards',
        })
      );
    }
    if (!present) {
      if (animations.length) {
        animations[0].onfinish = () => {
          if (media.current) media.current.style.visibility = 'hidden';
          if (heading.current) heading.current.style.visibility = 'hidden';
          remove();
        };
      } else remove();
    }
    return () =>
      animations.forEach((a) => {
        a.onfinish = null;
        a.cancel();
      });
  }, [source, present, remove, quiet, parentPresent]);
  return (
    <div className="expanded-project">
      <div ref={media} className="expanded-media">
        <ProjectVisual project={project} />
      </div>
      <h3 ref={heading}>{project.name}</h3>
      <motion.div initial={quiet ? false : { opacity: 0.25, y: 6 }} animate={{ opacity: 1, y: 0 }}>
        <p>{project.description}</p>
        <ProjectTags project={project} />
        <p>{project.details}</p>
        <p className="project-credit">{project.credit}</p>
        {project.photoCredit && (
          <small>
            <a href={project.photoCredit.source} target="_blank" rel="noreferrer">
              {project.photoCredit.label}
            </a>{' '}
            ·{' '}
            <a href={project.photoCredit.licenseUrl} target="_blank" rel="noreferrer">
              {project.photoCredit.license}
            </a>
          </small>
        )}
        {project.id === 'portfolio' && <PortfolioComparison />}
        <ProjectLinks project={project} />
      </motion.div>
    </div>
  );
}

export default function ProjectArchive({ navigation }) {
  const dialog = useRef(null),
    lastScroll = useRef(0),
    previous = useRef(null);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [present, remove] = usePresence();
  const quiet = useQuietMotion();
  const { route, origin, source, open, close } = navigation;
  const detail = projects.find((p) => p.id === route);
  const initialRoute = useRef(route);
  const [trigger] = useState(() => origin || document.querySelector('.palette-trigger'));
  useDialog(dialog, trigger, navigation.finish);
  useLayoutEffect(() => {
    const el = dialog.current;
    if (route === 'all' && previous.current && previous.current !== 'all') {
      el.scrollTop = lastScroll.current;
      el.querySelector('[data-project="' + previous.current + '"]')?.focus({ preventScroll: true });
    } else if (detail) {
      el.scrollTop = 0;
      el.querySelector('.archive-return')?.focus({ preventScroll: true });
    }
    previous.current = route;
  }, [route, detail]);
  useLayoutEffect(() => {
    const el = dialog.current;
    if (quiet || !el.animate) {
      if (!present) remove();
      return;
    }
    const rect = el.getBoundingClientRect(),
      from = trigger?.getBoundingClientRect();
    const x = from ? from.left + from.width / 2 - rect.left : rect.width / 2;
    const y = from ? from.top + from.height / 2 - rect.top : rect.height / 2;
    const radius = Math.hypot(
      Math.max(Math.abs(x), Math.abs(rect.width - x)),
      Math.max(Math.abs(y), Math.abs(rect.height - y))
    );
    const circular =
      initialRoute.current === 'all' && CSS.supports('clip-path', 'circle(1px at 0 0)');
    const start = circular ? { clipPath: `circle(0px at ${x}px ${y}px)` } : { opacity: 0 };
    const end = circular
      ? { clipPath: `circle(${radius + 2}px at ${x}px ${y}px)` }
      : { opacity: 1 };
    if (present) el.style.visibility = '';
    const animation = el.animate(present ? [start, end] : [end, start], {
      duration: present ? 460 : 260,
      easing: 'cubic-bezier(.2,.8,.2,1)',
      fill: present ? 'backwards' : 'forwards',
    });
    if (!present) {
      animation.onfinish = () => {
        el.style.visibility = 'hidden';
        remove();
      };
    }
    return () => {
      animation.onfinish = null;
      if (present) animation.cancel();
    };
  }, [trigger, present, remove, quiet]);
  const matches = projects.filter(
    (p) =>
      (filter === 'All' || p.categories.includes(filter)) &&
      [p.name, p.description, ...p.technologies]
        .join(' ')
        .toLowerCase()
        .includes(search.trim().toLowerCase())
  );
  return (
    <dialog
      ref={dialog}
      className="archive-dialog"
      aria-labelledby="archive-heading"
      onClick={(event) => {
        // Native dialog backdrop clicks target the dialog itself. The dialog's
        // positioned box can include the backdrop area, so bounds checks are unreliable.
        if (event.target === event.currentTarget) close(true);
      }}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      data-closing={!present || undefined}
    >
      <div className="archive-inner">
        <header className="archive-header">
          <div>
            <motion.div
              key={route}
              className="eyebrow"
              initial={{ opacity: 0.4, x: -4 }}
              animate={{ opacity: 1, x: 0 }}
            >
              {detail ? (
                <button
                  className="archive-return"
                  onClick={() =>
                    route !== 'all' &&
                    (history.state?.fromArchive ? close() : open('all', trigger, true))
                  }
                >
                  <FiArrowLeft /> Project archive / {detail.category}
                </button>
              ) : (
                'SELECTED WORK / INDEX'
              )}
            </motion.div>
            <h2 id="archive-heading">{detail ? 'Project details' : 'Project archive'}</h2>
          </div>
          <button
            className="round-control"
            onClick={() => close(true)}
            aria-label="Close project archive"
            autoFocus
          >
            <FiX />
          </button>
        </header>
        <AnimatePresence>
          {detail && (
            <ProjectDetail
              key={detail.id}
              project={detail}
              source={source}
              quiet={quiet}
              parentPresent={present}
            />
          )}
        </AnimatePresence>
        <div hidden={Boolean(detail)}>
          <label className="archive-search">
            <FiSearch />
            <input
              type="search"
              aria-label="Search projects and technologies"
              placeholder="Search projects and technologies"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
          <div className="filters" role="group" aria-label="Project category">
            {categories.map((c) => (
              <button aria-pressed={filter === c} key={c} onClick={() => setFilter(c)}>
                {filter === c && (
                  <motion.i
                    aria-hidden="true"
                    className="filter-fill"
                    layoutId="archive-filter"
                    transition={motionTiming.spring}
                  />
                )}
                <span>{c}</span>
              </button>
            ))}
          </div>
          <p className="result-count" role="status">
            <AnimatedCounter key={matches.length} value={matches.length} />{' '}
            {matches.length === 1 ? 'project' : 'projects'}
          </p>
          <div className="archive-results">
            <AnimatePresence mode="popLayout">
              {matches.map((p, i) => (
                <motion.article
                  layout="position"
                  key={p.id}
                  initial={{ opacity: 0, y: 7 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{
                    duration: quiet ? 0 : 0.21,
                    delay: quiet ? 0 : Math.min(i, 5) * 0.025,
                  }}
                >
                  <ProjectVisual project={p} />
                  <div className="archive-info">
                    <small>{p.category}</small>
                    <h3>{p.name}</h3>
                    <p>{p.description}</p>
                    <ProjectTags project={p} />
                    <button
                      className="detail-toggle"
                      data-project={p.id}
                      onClick={(e) => {
                        lastScroll.current = dialog.current.scrollTop;
                        open(p.id, e.currentTarget);
                      }}
                    >
                      Project details
                    </button>
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </div>
          {!matches.length && (
            <p className="archive-empty">
              No projects match this search.{' '}
              <button
                onClick={() => {
                  setFilter('All');
                  setSearch('');
                }}
              >
                Clear filters
              </button>
            </p>
          )}
        </div>
      </div>
    </dialog>
  );
}
