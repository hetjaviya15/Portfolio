import { sectionLabel } from '../../data/socialLinks';
import { useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, useInView, useScroll, useTransform } from 'framer-motion';
import { FiCode, FiLayers, FiCpu, FiDatabase, FiSend } from 'react-icons/fi';
import { projects } from '../../data/projects';
import { stations, exploring } from '../../data/technologies';
import SectionHeading from '../shared/SectionHeading';
import { motionTiming, useFineMotion } from '../../motion/settings';
import './Skills.css';

const stationIcons = [FiCode, FiLayers, FiCpu, FiDatabase, FiSend];

function Connection({ progress }) {
  const path = 'M0 22 H33 Q39 22 45 16 L54 7 Q60 1 67 1 H86 Q91 1 96 6 L106 17 Q110 22 117 22 H200';
  return (
    <svg aria-hidden="true" className="connection" viewBox="0 0 200 26" preserveAspectRatio="none">
      <path d={path} stroke="#c2d0df" />
      <motion.path d={path} stroke="#3e87cb" style={{ pathLength: progress }} />
      <path d={path} className="signal" />
    </svg>
  );
}

function TechnologyNode({ tool, active, connected, select, delay }) {
  const Icon = tool.icon;
  return (
    <motion.li
      initial={{ opacity: 0, y: 5 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ ...motionTiming.spring, delay }}
      viewport={{ once: true }}
    >
      <button
        type="button"
        data-connected={connected || undefined}
        aria-pressed={active}
        aria-describedby={active ? 'tool-description' : undefined}
        onFocus={select}
        onClick={select}
        onPointerEnter={(e) => e.pointerType === 'mouse' && select()}
      >
        <Icon aria-hidden="true" style={{ color: tool.color }} />
        {tool.name}
      </button>
    </motion.li>
  );
}

export default function Skills() {
  const [selected, setSelected] = useState(stations[0].tools[0]);
  const [reverse, setReverse] = useState(false);
  function selectTool(tool, index) {
    setReverse(index < stations.findIndex((s) => s.tools.includes(selected)));
    setSelected(tool);
  }
  const related = projects.filter((p) =>
    p.technologies.some((t) => t.toLowerCase() === selected.name.toLowerCase())
  );
  const projectNote = related.length
    ? ' Used in ' + related.map((p) => p.name).join(', ') + '.'
    : '';
  const panel = useRef(null);
  const reduced = useReducedMotion();
  const fine = useFineMotion(),
    visible = useInView(panel);
  const { scrollYProgress } = useScroll({ target: panel, offset: ['start end', 'center center'] });
  const progress = useTransform(scrollYProgress, [0, 1], [0, 1]);
  function spotlight(e) {
    if (!fine || e.pointerType !== 'mouse') return;
    const box = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--spot-x', e.clientX - box.left + 'px');
    e.currentTarget.style.setProperty('--spot-y', e.clientY - box.top + 'px');
  }
  return (
    <section id="skills" className="section toolkit">
      <div className="container">
        <SectionHeading
          eyebrow={sectionLabel('skills', 'THE TOOLKIT')}
          title="Ideas. Tools. Creation."
        >
          A growing ecosystem of technologies, connected by a desire to build.
        </SectionHeading>
        <div
          ref={panel}
          className="blueprint"
          data-visible={visible}
          data-reverse={reverse}
          onPointerMove={spotlight}
        >
          <motion.div
            className="blueprint-caption"
            initial={{ opacity: 0.4 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            <span>Engineering workflow</span>
            <span>From an idea to a working product.</span>
          </motion.div>
          <div className="stations">
            {stations.map((station, i) => {
              const Icon = stationIcons[i],
                active = station.tools.includes(selected);
              return (
                <motion.div
                  key={station.name}
                  className={'station' + (active ? ' selected' : '')}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.06 }}
                >
                  {i < stations.length - 1 && (
                    <Connection
                      key={'path-' + (active ? selected.name : 'idle')}
                      progress={reduced ? 1 : progress}
                    />
                  )}
                  {i < stations.length - 1 && (
                    <motion.i
                      className="vertical-connection"
                      aria-hidden="true"
                      initial={reduced ? false : { scaleY: 0 }}
                      whileInView={{ scaleY: 1 }}
                      viewport={{ once: true, amount: 0.1 }}
                      transition={{ duration: motionTiming.section }}
                    />
                  )}
                  <div className="station-symbol">
                    <Icon aria-hidden="true" />
                  </div>
                  <h3>
                    <small>{String(i + 1).padStart(2, '0')}</small>
                    {station.name}
                  </h3>
                  <p>{station.purpose}</p>
                  <ul>
                    {station.tools.map((tool, j) => (
                      <TechnologyNode
                        key={tool.name}
                        tool={tool}
                        active={tool === selected}
                        connected={
                          tool !== selected &&
                          related.some((p) =>
                            p.technologies.some((t) => t.toLowerCase() === tool.name.toLowerCase())
                          )
                        }
                        select={() => selectTool(tool, i)}
                        delay={j * 0.035}
                      />
                    ))}
                  </ul>
                  <AnimatePresence initial={false} mode="wait">
                  {active && (
                    <motion.div
                      key={selected.name}
                      className="mobile-tool-description"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: reduced ? 0 : motionTiming.micro, ease: motionTiming.ease }}
                      style={{ overflow: 'hidden' }}
                    >
                      {selected.description}
                      {projectNote}
                    </motion.div>
                  )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
          <div className="tool-description" id="tool-description" role="status">
            <span>{selected.name}</span>
            <motion.p
              key={selected.name}
              initial={{ opacity: 0.25, x: 4 }}
              animate={{ opacity: 1, x: 0 }}
            >
              {selected.description}
              {projectNote}
            </motion.p>
          </div>
        </div>
        <div className="exploring">
          <strong>Currently exploring</strong>
          <ul>
            {exploring.map((t, i) => (
              <li key={t}>
                <motion.span
                  initial={reduced ? false : { clipPath: 'inset(0 100% 0 0)' }}
                  whileInView={{ clipPath: 'inset(0 0% 0 0)' }}
                  transition={{
                    duration: 0.6,
                    delay: i * 0.15,
                    ease: (value) => Math.ceil(value * t.length) / t.length,
                  }}
                  viewport={{ once: true }}
                >
                  {t}
                </motion.span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
