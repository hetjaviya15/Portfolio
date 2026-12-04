import { motion, useScroll } from 'framer-motion';
import { FiArrowUp, FiCommand, FiTerminal } from 'react-icons/fi';
import { FaGithub, FaLinkedinIn } from 'react-icons/fa';
import { navLinks, socialLinks } from '../../data/socialLinks';
import { AnimatedText } from '../shared/SectionHeading';
import TextScramble from '../../motion/TextScramble';
import Magnetic from '../Magnetic/Magnetic';
import { SectionTransition } from '../../motion/Surface';
import './Footer.css';

export default function Footer({ launch }) {
  const { scrollYProgress } = useScroll();
  return (
    <footer className="footer">
      <motion.div
        className="container"
        initial={{ opacity: 0.5, y: 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
      >
        <div className="footer-top">
          <div className="footer-brand">
            <a href="#home" className="footer-logo">
              <AnimatedText>
                <TextScramble>Het</TextScramble>
                <span className="brand-period">.</span>
              </AnimatedText>
            </a>
            <motion.p
              className="footer-tagline"
              initial={{ opacity: 0.3, y: 5 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.12 }}
            >
              Designed with intention. Built with curiosity.
            </motion.p>
          </div>
          <nav aria-label="Footer">
            <ul className="footer-nav-links">
              {navLinks.map(([name, id], index) => (
                <motion.li
                  key={id}
                  initial={{ opacity: 0, y: 4 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.035 }}
                >
                  <a className="footer-nav-link-item" href={'#' + id}>
                    {name}
                  </a>
                </motion.li>
              ))}
            </ul>
          </nav>
          <motion.div
            className="footer-socials"
            initial="idle"
            whileInView="ready"
            viewport={{ once: true }}
            variants={{ ready: { transition: { staggerChildren: 0.08 } } }}
          >
            <motion.a
              variants={{ idle: { opacity: 0.2, y: 5 }, ready: { opacity: 1, y: 0 } }}
              className="footer-social-icon"
              href={socialLinks.github}
              aria-label="GitHub"
            >
              <FaGithub />
            </motion.a>
            <motion.a
              variants={{ idle: { opacity: 0.2, y: 5 }, ready: { opacity: 1, y: 0 } }}
              className="footer-social-icon"
              href={socialLinks.linkedin}
              aria-label="LinkedIn"
            >
              <FaLinkedinIn />
            </motion.a>
          </motion.div>
        </div>
        <SectionTransition className="footer-rule" />
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Het Javiya.</p>
          <div className="footer-launchers">
            <button onClick={(e) => launch('terminal', e.currentTarget)}>
              <FiTerminal /> Terminal
            </button>
            <button onClick={(e) => launch('palette', e.currentTarget)}>
              <FiCommand /> Commands <kbd>Ctrl / ⌘ K</kbd>
            </button>
          </div>
          <Magnetic range={55} speed={0.08}>
            <a className="back-top" href="#home">
              Back to top{' '}
              <span className="return-ring">
                <svg viewBox="0 0 36 36" aria-hidden="true">
                  <circle cx="18" cy="18" r="16" />
                  <motion.circle cx="18" cy="18" r="16" style={{ pathLength: scrollYProgress }} />
                </svg>
                <FiArrowUp />
              </span>
            </a>
          </Magnetic>
        </div>
      </motion.div>
    </footer>
  );
}
