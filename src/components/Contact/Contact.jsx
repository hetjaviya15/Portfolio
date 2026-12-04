import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { FiArrowLeft, FiArrowUpRight, FiCheck, FiCopy, FiEdit3, FiMail } from 'react-icons/fi';
import { FaGithub, FaLinkedinIn } from 'react-icons/fa';
import { sectionLabel, socialLinks } from '../../data/socialLinks';
import Magnetic from '../Magnetic/Magnetic';
import { AnimatedText, ChapterLabel } from '../shared/SectionHeading';
import { TiltCard } from '../../motion/Surface';
import { useInView } from 'framer-motion';
import { motionTiming, usePageVisible, usePanelMotion } from '../../motion/settings';
import './Contact.css';

const topics = [
  'Project collaboration',
  'Internship opportunity',
  'Open-source contribution',
  'Technical discussion',
  'Just saying hello',
];
const initialDraft = { name: '', email: '', subject: '', message: '' };

function ContactComposer({ draft, setDraft, close }) {
  const first = useRef(null);
  const [problem, setProblem] = useState(null);
  const [opened, setOpened] = useState(false);
  useEffect(() => {
    first.current?.focus({ preventScroll: true });
  }, []);
  function change(e) {
    e.target.setCustomValidity('');
    if (problem?.field === e.target.name) setProblem(null);
    setOpened(false);
    setDraft({ ...draft, [e.target.name]: e.target.value });
  }
  function submit(e) {
    e.preventDefault();
    for (const field of ['name', 'message']) {
      const el = e.currentTarget.elements.namedItem(field);
      if (!el.value.trim()) {
        el.setCustomValidity('Please enter a ' + field + '.');
        el.reportValidity();
        return;
      }
    }
    const body =
      draft.message.trim() + '\r\n\r\n' + draft.name.trim() + '\r\n' + draft.email.trim();
    const url =
      'mailto:' +
      socialLinks.email +
      '?subject=' +
      encodeURIComponent(draft.subject) +
      '&body=' +
      encodeURIComponent(body);
    window.location.href = url;
    setOpened(true);
  }
  return (
    <form
      className="letter-form"
      onSubmit={submit}
      onInvalid={(e) => {
        const { name, validationMessage } = e.target;
        setProblem((previous) => previous || { field: name, message: validationMessage });
      }}
    >
      <div className="composer-top">
        <motion.strong layoutId="letter-recipient">To · Het Javiya</motion.strong>
        <button type="button" onClick={close}>
          <FiArrowLeft /> Back to letter
        </button>
      </div>
      <div className="letter-fields">
        <label>
          <span>Your name</span>
          <input
            ref={first}
            name="name"
            aria-invalid={problem?.field === 'name' || undefined}
            aria-describedby={problem?.field === 'name' ? 'draft-error' : undefined}
            autoComplete="name"
            required
            maxLength={90}
            value={draft.name}
            onChange={change}
          />
        </label>
        <label>
          <span>Email address</span>
          <input
            type="email"
            name="email"
            aria-invalid={problem?.field === 'email' || undefined}
            aria-describedby={problem?.field === 'email' ? 'draft-error' : undefined}
            autoComplete="email"
            required
            maxLength={254}
            value={draft.email}
            onChange={change}
          />
        </label>
      </div>
      <label>
        <span>Conversation topic</span>
        <select
          required
          name="subject"
          aria-invalid={problem?.field === 'subject' || undefined}
          aria-describedby={problem?.field === 'subject' ? 'draft-error' : undefined}
          value={draft.subject}
          onChange={change}
        >
          <option value="" disabled>
            Choose a topic
          </option>
          {topics.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <label>
        <span>Message</span>
        <textarea
          required
          rows="4"
          name="message"
          aria-invalid={problem?.field === 'message' || undefined}
          aria-describedby={problem?.field === 'message' ? 'draft-error' : undefined}
          maxLength={2500}
          value={draft.message}
          onChange={change}
        />
      </label>
      <AnimatePresence>
        {problem && (
          <motion.p
            id="draft-error"
            role="alert"
            initial={{ opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            {problem.message}
          </motion.p>
        )}
      </AnimatePresence>
      <div className="composer-send">
        <Magnetic>
          <button type="submit" className="letter-action">
            <FiMail /> Open email draft
          </button>
        </Magnetic>
        <small role="status" className={opened ? 'draft-opened' : undefined}>
          {opened ? 'Continue in your email app to send.' : 'Review and send in your email app.'}
        </small>
      </div>
    </form>
  );
}

export default function Contact() {
  const composerMotion = usePanelMotion();
  const [open, setOpen] = useState(false),
    [draft, setDraft] = useState(initialDraft);
  const [copyState, setCopyState] = useState('');
  const section = useRef(null),
    visible = useInView(section),
    pageVisible = usePageVisible();
  const invite = useRef(null),
    returnFocus = useRef(false);
  useEffect(() => {
    if (!copyState) return;
    const timer = setTimeout(() => setCopyState(''), 2400);
    return () => clearTimeout(timer);
  }, [copyState]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(socialLinks.email);
      setCopyState('Copied');
    } catch {
      setCopyState('Select the address to copy');
    }
  }
  return (
    <section
      ref={section}
      id="contact"
      className="section contact-letter"
      data-moving={visible && pageVisible && !open}
    >
      <div className="letter-grid" aria-hidden="true">
        <i />
        <i />
      </div>
      <div className="container">
        <header className="letter-heading">
          <div className="eyebrow">
            <ChapterLabel>{sectionLabel('contact', 'THE NEXT CONVERSATION')}</ChapterLabel>
          </div>
          <h2>
            <AnimatedText>Every great idea</AnimatedText>
            <AnimatedText delay={0.08}>
              starts with a{' '}
              <em>
                hello.
                <svg viewBox="0 0 120 12" aria-hidden="true">
                  <motion.path
                    d="M3 9 Q49 0 116 5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    initial={{ pathLength: 0 }}
                    whileInView={{ pathLength: 1 }}
                    transition={{ duration: 0.7, delay: 0.3 }}
                    viewport={{ once: true }}
                  />
                </svg>
              </em>
            </AnimatedText>
          </h2>
          <motion.p
            initial={{ opacity: 0.5, y: 5 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.14 }}
            viewport={{ once: true }}
          >
            Whether it’s an interesting project, an opportunity to collaborate, or a conversation
            about technology — I’d love to hear from you.
          </motion.p>
        </header>
        <LayoutGroup id="letter">
          <TiltCard
            enabled={!open}
            degrees={1.25}
            initial={{ y: 9, opacity: 0.8 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true }}
            layout="size"
            className={'letter-paper' + (open ? ' composing' : '')}
            transition={{ duration: motionTiming.hover }}
          >
            <AnimatePresence mode="wait" initial={false}>
              {open ? (
                <motion.div
                  key="composer"
                  {...composerMotion}
                >
                  <ContactComposer
                    draft={draft}
                    setDraft={setDraft}
                    close={() => {
                      returnFocus.current = true;
                      setOpen(false);
                    }}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="invite"
                  className="letter-invite"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, y: -12, transition: { delay: 0.15, duration: 0.16 } }}
                  onAnimationComplete={() => {
                    if (returnFocus.current) {
                      invite.current?.focus({ preventScroll: true });
                      returnFocus.current = false;
                    }
                  }}
                >
                  <motion.i
                    className="envelope-flap"
                    aria-hidden="true"
                    initial={{ rotateX: 0 }}
                    exit={{ rotateX: 155, opacity: 0.15 }}
                    transition={{ duration: 0.28, ease: motionTiming.ease }}
                  />
                  <div className="stamp" aria-hidden="true">
                    <FiMail />
                    <b>HJ</b>
                  </div>
                  <span className="letter-address">CORRESPONDENCE</span>
                  <motion.p layoutId="letter-recipient">To Het Javiya</motion.p>
                  <Magnetic>
                    <button ref={invite} className="letter-action" onClick={() => setOpen(true)}>
                      <FiEdit3 /> Write me a message
                    </button>
                  </Magnetic>
                </motion.div>
              )}
            </AnimatePresence>
          </TiltCard>
        </LayoutGroup>
        <div className="connection-strip">
          {[
            [FaGithub, 'GitHub', socialLinks.github],
            [FaLinkedinIn, 'LinkedIn', socialLinks.linkedin],
          ].map(([Icon, label, href], i) => (
            <Magnetic key={label} range={65} speed={0.09}>
              <motion.a
                href={href}
                target="_blank"
                rel="noreferrer"
                initial={{ opacity: 0, y: 6 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                viewport={{ once: true }}
              >
                <Icon />
                {label}
                <FiArrowUpRight className="direction" />
              </motion.a>
            </Magnetic>
          ))}
          {socialLinks.email && (
            <div className="email-actions">
              <a href={'mailto:' + socialLinks.email}>
                <FiMail />
                {socialLinks.email}
              </a>
              <button aria-label="Copy email address" onClick={copy}>
                {copyState === 'Copied' ? <FiCheck /> : <FiCopy />}
              </button>
              <span role="status">
                <AnimatePresence>
                  {copyState && (
                    <motion.b
                      key={copyState}
                      initial={{ opacity: 0, y: 3 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                    >
                      {copyState}
                    </motion.b>
                  )}
                </AnimatePresence>
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
