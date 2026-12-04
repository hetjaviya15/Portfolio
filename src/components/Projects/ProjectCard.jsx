import { motion, useReducedMotion, useTransform } from 'framer-motion';
import { FiArrowUpRight, FiCompass, FiMonitor, FiTerminal, FiLayers } from 'react-icons/fi';
import { TiltCard } from '../../motion/Surface';
import Magnetic from '../Magnetic/Magnetic';

export function ProjectVisual({ project, imageX = 0 }) {
  if (project.id === 'promptlint')
    return (
      <div className="project-art terminal-art">
        <div className="terminal-window">
          <div className="terminal-title">
            <FiTerminal /> PromptLint AI <span>CLI</span>
          </div>
          <pre>
            <b>$ {project.command}</b>
            {'\n'}
            {project.output?.join('\n')}
          </pre>
        </div>
      </div>
    );
  const Icon =
    project.id === 'safar' ? FiCompass : project.category === 'Desktop' ? FiMonitor : FiLayers;
  return (
    <div className={'project-art art-' + project.id}>
      {project.image ? (
        <motion.img
          style={{ x: imageX }}
          loading="lazy"
          src={project.image}
          alt={project.imageAlt || project.name + ' preview'}
        />
      ) : (
        <div className="project-illustration">
          <Icon />
          <span>{project.name}</span>
          <small>Project illustration</small>
        </div>
      )}
    </div>
  );
}

export function ProjectLinks({ project }) {
  return (
    <div className="project-actions">
      {[
        [project.github, 'GitHub'],
        [project.url, project.urlLabel || 'View project'],
      ]
        .filter(([url]) => url)
        .map(([url, label]) => (
          <Magnetic key={url}>
            <a href={url} target="_blank" rel="noreferrer">
              {label} <FiArrowUpRight aria-hidden="true" />
            </a>
          </Magnetic>
        ))}
    </div>
  );
}

export function ProjectTags({ project }) {
  return (
    <ul className="project-tags" aria-label="Technologies">
      {project.technologies.map((t, i) => (
        <li key={t} style={{ '--tag-index': i }}>
          {t}
        </li>
      ))}
    </ul>
  );
}

export default function ProjectCard({ project, index, progress, current, pinned, onOpen }) {
  const reduced = useReducedMotion();
  const center = index / 3;
  const x = useTransform(progress, [center - 0.33, center, center + 0.33], [9, 0, -9]);
  function direction(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = (e.clientX - rect.left) / rect.width - 0.5;
    const dy = (e.clientY - rect.top) / rect.height - 0.5;
    const horiz = Math.abs(dx) > Math.abs(dy);
    e.currentTarget.style.setProperty('--edge-x', horiz ? Math.sign(dx) * 100 + '%' : '0%');
    e.currentTarget.style.setProperty('--edge-y', horiz ? '0%' : Math.sign(dy) * 100 + '%');
  }
  return (
    <article
      className={'exhibit exhibit-' + project.id + (current ? ' in-view' : '')}
      inert={pinned && !current}
    >
      <TiltCard className="visual-space" degrees={1.8}>
        <div className="preview-frame">
          <ProjectVisual project={project} imageX={pinned && !reduced ? x : 0} />
          <button
            className="preview-open"
            data-cursor="project"
            aria-label={'View ' + project.name + ' project'}
            onPointerEnter={direction}
            onPointerLeave={direction}
            onClick={(e) => onOpen(project.id, e.currentTarget)}
          >
            <span aria-hidden="true">
              <FiArrowUpRight />
            </span>
          </button>
        </div>
      </TiltCard>
      <motion.div
        className="project-copy"
        animate={{ opacity: current || !pinned ? 1 : 0.65 }}
        transition={{ duration: 0.25 }}
      >
        <div className="project-kicker">
          <span>{String(index + 1).padStart(2, '0')}</span> {project.category}
        </div>
        <h3>{project.name}</h3>
        <p>{project.description}</p>
        <ProjectTags project={project} />
        <ProjectLinks project={project} />
      </motion.div>
    </article>
  );
}
