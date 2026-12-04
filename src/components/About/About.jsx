import { sectionLabel, socialLinks } from '../../data/socialLinks';
import { useState, useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { FaGraduationCap, FaCode, FaBrain, FaExternalLinkAlt } from 'react-icons/fa';
import portrait from '../../assets/profile/profile-portrait.webp';
import mobilePortrait from '../../assets/profile/profile-mobile.webp';
import { AnimatedText, ChapterLabel } from '../shared/SectionHeading';
import { TiltCard, SectionTransition } from '../../motion/Surface';
import { FiRotateCw } from 'react-icons/fi';
import { useInView } from 'framer-motion';
import { usePageVisible, useAmbientPaused } from '../../motion/settings';
import LineReveal from '../../motion/LineReveal';
import { revealItem, staggerGroup } from '../../motion/settings';
import './About.css';

export default function About() {
  const [flipped, setFlipped] = useState(false);
  const signature = useRef(null);
  const signatureVisible = useInView(signature);
  const pageVisible = usePageVisible();
  const paused = useAmbientPaused();
  const photoRef = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: photoRef, offset: ['start end', 'end start'] });
  const photoY = useTransform(scrollYProgress, [0, 1], [-6, 6]);
  return (
    <section id="about" className="about section section-secondary">
      <div className="about-container container">
        {/* Left Column: Story & University Info */}
        <motion.div
          className="about-content"
          variants={staggerGroup}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
        >
          <motion.span className="section-tag" variants={revealItem}>
            <ChapterLabel>{sectionLabel('about', 'About Me')}</ChapterLabel>
          </motion.span>
          <motion.h2 className="section-title" variants={revealItem}>
            <AnimatedText>Engineering Tomorrow's AI Systems</AnimatedText>
            <SectionTransition className="about-accent" />
          </motion.h2>

          <LineReveal className="about-description">
            I am a second-year <strong>B.Tech in Computer Science & Artificial Intelligence</strong>{' '}
            student at
            <strong> Newton School of Technology</strong> in partnership with{' '}
            <strong>Rishihood University</strong>. Passionate about coding, technology, and
            continuous growth, I thrive on solving complex software challenges.
          </LineReveal>

          <LineReveal className="about-description" delay={70}>
            My curriculum blends cutting-edge computer science fundamentals with core artificial
            intelligence modules. I am deeply invested in mastering data structures, algorithms,
            machine learning, and frontend application engineering.
          </LineReveal>

          <div className="about-institutions">
            <motion.div className="institution-card" variants={revealItem}>
              <div className="institution-icon">
                <FaGraduationCap />
              </div>
              <div className="institution-info">
                <h3>Newton School of Technology</h3>
                <p>B.Tech in Computer Science & AI (2025 - 2029)</p>
              </div>
            </motion.div>

            <motion.div className="institution-card" variants={revealItem}>
              <div className="institution-icon">
                <FaExternalLinkAlt />
              </div>
              <div className="institution-info">
                <h3>Rishihood University</h3>
                <p>Campus & Academic Partner, Delhi NCR</p>
              </div>
            </motion.div>
          </div>

          <div className="about-interests">
            <motion.div className="interest-tag" variants={revealItem}>
              <FaCode /> Software Development
            </motion.div>
            <motion.div className="interest-tag" variants={revealItem}>
              <FaBrain /> Artificial Intelligence
            </motion.div>
            <motion.div className="interest-tag" variants={revealItem}>
              <FaCode /> Problem Solving
            </motion.div>
            <motion.div className="interest-tag" variants={revealItem}>
              <FaBrain /> Machine Learning
            </motion.div>
          </div>
          <div ref={signature} className="about-signature" data-playing={signatureVisible && pageVisible} data-static={paused || reduced}>
            <svg viewBox="0 0 292 84" role="img" aria-label="Het Javiya">
              <g fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                <path pathLength="1" d="M5 40 C28 25 48 4 39 6 C29 8 19 48 13 59 M12 46 Q32 28 57 29 M61 8 Q46 34 40 56 Q42 61 54 48 C73 31 65 29 58 38 C43 58 59 61 75 42 M84 22 Q62 60 75 55 Q80 54 87 47 M67 37 L94 33"/>
                <path pathLength="1" d="M99 26 Q126 6 156 10 Q145 11 139 27 C131 50 119 82 104 73 C95 65 114 52 141 44 M161 39 C157 31 143 41 142 51 C140 62 154 50 161 38 Q148 64 166 47 Q172 38 174 36 Q166 61 176 53 Q186 45 188 34 Q182 47 194 41 M200 36 Q183 65 204 46 M201 29 l2 -3 M211 36 Q198 60 209 53 Q219 45 224 36 C215 58 202 81 194 73 Q190 66 222 49 M245 39 C241 30 226 42 226 51 C226 61 239 47 245 37 Q235 60 248 52 Q268 39 282 42"/>
                <path className="signature-swash" pathLength="1" d="M85 70 C141 55 205 56 277 58 Q252 58 235 62"/>
              </g>
            </svg>
            <small>STILL LEARNING. ALWAYS BUILDING.</small>
          </div>
        </motion.div>

        {/* Right Column: Visual Interactive Student Card & Stats */}
        <motion.div
          className="about-visual"
          initial={{ opacity: 0, x: 50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ type: 'spring', stiffness: 50, damping: 15 }}
        >
          <div className="visual-card-wrapper">
            <TiltCard className="identity-shell" degrees={3.5}>
              <motion.div
                className="identity-turn"
                animate={{ rotateY: flipped ? 180 : 0 }}
                transition={
                  reduced ? { duration: 0 } : { type: 'spring', stiffness: 115, damping: 23 }
                }
              >
                <div
                  className="student-badge-card identity-front"
                  inert={flipped}
                  aria-hidden={flipped}
                >
                  <div className="badge-header">
                    <div className="badge-logo-container">NST</div>
                    <div className="badge-status">STUDENT ID</div>
                  </div>
                  <motion.div
                    className="badge-photo"
                    ref={photoRef}
                    initial={reduced ? false : { clipPath: 'inset(0 0 80% 0)' }}
                    whileInView={{ clipPath: 'inset(0 0 0% 0)' }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7 }}
                  >
                    <motion.img
                      onLoad={(e) => {
                        e.currentTarget.dataset.loaded = 'true';
                      }}
                      src={portrait}
                      srcSet={mobilePortrait + ' 336w, ' + portrait + ' 504w'}
                      sizes="(max-width: 480px) 72vw, 300px"
                      width="504"
                      height="630"
                      loading="lazy"
                      alt="Het Javiya standing in front of palm trees"
                      style={{ y: reduced ? 0 : photoY }}
                    />
                  </motion.div>
                  <motion.div
                    className="badge-details"
                    variants={staggerGroup}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                  >
                    <motion.h3 variants={revealItem}>HET JAVIYA</motion.h3>
                    <motion.p className="badge-title" variants={revealItem}>
                      CS & AI Engineer
                    </motion.p>
                    <motion.div className="badge-grid" variants={revealItem}>
                      <div>
                        <span className="badge-label">BATCH</span>
                        <span className="badge-val">2025</span>
                      </div>
                      <div>
                        <span className="badge-label">ROLE</span>
                        <span className="badge-val">Developer</span>
                      </div>
                    </motion.div>
                  </motion.div>
                  <div className="badge-footer">
                    <div className="barcode"></div>
                  </div>
                </div>
                <div
                  className="student-badge-card identity-back"
                  inert={!flipped}
                  aria-hidden={!flipped}
                >
                  <div className="badge-header">
                    <span className="badge-logo-container">HJ</span>
                    <span className="badge-status">DEVELOPER ID</span>
                  </div>
                  <div className="identity-notes">
                    <h3>Build. Learn. Repeat.</h3>
                    <p>Curiosity is the starting point of everything I build.</p>
                    <dl>
                      <dt>Interests</dt>
                      <dd>Software development, AI and problem solving</dd>
                      <dt>Currently learning</dt>
                      <dd>Data structures, algorithms and machine learning</dd>
                    </dl>
                    <div className="id-links">
                      <a href={socialLinks.github} target="_blank" rel="noreferrer">
                        GitHub ↗
                      </a>
                      <a href={socialLinks.linkedin} target="_blank" rel="noreferrer">
                        LinkedIn ↗
                      </a>
                    </div>
                  </div>
                  <div className="barcode" aria-hidden="true" />
                </div>
              </motion.div>
            </TiltCard>
            <button
              className="id-flip"
              type="button"
              aria-pressed={flipped}
              onClick={() => setFlipped(!flipped)}
            >
              <FiRotateCw aria-hidden="true" /> Flip card
            </button>
          </div>
        </motion.div>
      </div>
      <SectionTransition className="about-connector" />
    </section>
  );
}
