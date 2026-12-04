import { memo, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView } from 'framer-motion';
import { FiCheck, FiCode, FiCopy, FiFileText } from 'react-icons/fi';
import { TiltCard } from '../../motion/Surface';
import {
  motionTiming,
  useAmbientPaused,
  usePageVisible,
  useQuietMotion,
} from '../../motion/settings';
import { stations, exploring } from '../../data/technologies';
import { featuredProjects } from '../../data/projects';

const files = {
  'developer.js': [
    'export const developer = {',
    '  name: "Het Javiya",',
    '  role: "Full-Stack Developer",',
    '  education: {',
    '    degree: "B.Tech in CS & AI",',
    '    institution: "Newton School of Technology",',
    '    university: "Rishihood University"',
    '  },',
    '  focus: ["AI/ML", "Software Eng", "Algorithms"],',
    '  passion: "Write neat & clean code"',
    '};',
  ].join('\n'),
  'skills.json': JSON.stringify(
    Object.fromEntries(stations.map((s) => [s.purpose, s.tools.map((t) => t.name)])),
    null,
    2
  ),
  'currently.md': ['# Currently exploring', '', ...exploring.map((topic) => '- ' + topic)].join(
    '\n'
  ),
  'projects.js':
    'export const projects = [\n' +
    featuredProjects
      .map((p) =>
        [
          '  {',
          '    name: ' + JSON.stringify(p.name) + ',',
          '    category: ' + JSON.stringify(p.category) + ',',
          '    stack: ' + JSON.stringify(p.technologies),
          '  }',
        ].join('\n')
      )
      .join(',\n') +
    '\n];',
};
const names = Object.keys(files);
const code = Object.fromEntries(
  Object.entries(files).map(([name, source]) => {
    let offset = 0;
    return [
      name,
      source.split('\n').map((text) => {
        const line = { text, offset, tokens: [] };
        offset += text.length + 1;
        for (const match of text.matchAll(
          /"[^"]*"|\b(?:const|export)\b|[\w]+(?=:)|#.*|[^"\w#]+|\w+/g
        )) {
          const token = match[0];
          const kind =
            token.startsWith('"') && text[match.index + token.length] !== ':'
              ? 'json-string'
              : /^[\w"#]/.test(token)
                ? 'json-key'
                : '';
          line.tokens.push({ token, kind, start: match.index });
        }
        return line;
      }),
    ];
  })
);

const EditorLine = memo(function EditorLine({ line, number, length, active }) {
  return (
    <span className={'editor-line' + (active ? ' active-line' : '')}>
      <span className="editor-number">{number}</span>
      <span className="editor-ink">
        <span className="editor-space">{line.text || ' '}</span>
        <span className="editor-tokens">
          {line.tokens.map(({ token, kind, start }) => (
            <span className={kind} key={start}>
              {token.slice(0, Math.max(0, length - start))}
            </span>
          ))}
          {active && <i className="editor-caret" />}
        </span>
      </span>
    </span>
  );
});

function FileContents({ name, panel, manual, instant, running }) {
  const lines = code[name];
  const [typed, setTyped] = useState(0);
  const count = instant ? files[name].length : typed;
  const active = lines.findLastIndex(line => count >= line.offset);
  const line = lines[active];
  const end = line.offset + line.text.length;

  useEffect(() => {
    if (instant || !running || count === files[name].length) return;
    const lineComplete = count === end;
    const next = lineComplete ? count + 1 : Math.min(count + 3, end);
    const timer = setTimeout(() => setTyped(next), lineComplete ? 110 : 24);
    return () => clearTimeout(timer);
  }, [instant, running, count, end, name]);

  useEffect(() => {
    const el = panel.current;
    const row = el.querySelector('.active-line');
    if (row && !manual.current && !instant)
      el.scrollTo({
        top: Math.max(0, row.offsetTop + row.offsetHeight - el.clientHeight + 12),
        behavior: active === 0 ? 'instant' : 'smooth',
      });
  }, [active, instant, panel, manual]);

  return <code>{lines.slice(0, active + 1).map((row, i) => (
    <EditorLine key={i} line={row} number={i + 1}
      length={Math.min(row.text.length, count - row.offset)} active={i === active} />
  ))}</code>;
}

function FileView({ name, alreadyOpened, onLeave }) {
  const panel = useRef(null), manual = useRef(false);
  const visible = useInView(panel);
  const running = usePageVisible();
  const quiet = useQuietMotion();
  const paused = useAmbientPaused();
  return (
    <motion.div
      className="graphic-card-body"
      ref={panel}
      id="code-panel"
      role="tabpanel"
      tabIndex={0}
      aria-labelledby={'file-' + name}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: quiet ? 0 : 0.16 }}
      exit={{ opacity: 0, transition: { duration: quiet ? 0 : 0.10 } }}
      onViewportLeave={() => {
        manual.current = false;
        onLeave(name);
      }}
      onWheel={() => {
        manual.current = true;
      }}
      onTouchStart={() => {
        manual.current = true;
      }}
      onKeyDown={() => {
        manual.current = true;
      }}
    >
      <pre className="reader-code">{files[name]}</pre>
      <pre aria-hidden="true">
        {(visible || quiet || paused) && <FileContents name={name} panel={panel}
          manual={manual} instant={alreadyOpened || quiet || paused} running={running} />}
      </pre>
    </motion.div>
  );
}

export default function CodeEditor() {
  const [name, setName] = useState(names[0]),
    [copied, setCopied] = useState('');
  const [opened, setOpened] = useState(() => new Set());
  function remember(file) {
    setOpened(previous => previous.has(file) ? previous : new Set(previous).add(file));
  }
  const copyRequest = useRef(0);
  function select(next) {
    if (next === name) return;
    remember(name);
    copyRequest.current++;
    setCopied('');
    setName(next);
  }
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(''), 2200);
    return () => clearTimeout(timer);
  }, [copied]);
  async function copy() {
    const request = ++copyRequest.current;
    try {
      await navigator.clipboard.writeText(files[name]);
      if (request === copyRequest.current) setCopied('Copied');
    } catch {
      if (request === copyRequest.current) setCopied('Copy unavailable');
    }
  }
  function keys(e, i) {
    const next = {
      ArrowRight: (i + 1) % names.length,
      ArrowLeft: (i + names.length - 1) % names.length,
      Home: 0,
      End: names.length - 1,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    select(names[next]);
    document.getElementById('file-' + names[next]).focus();
  }
  const Icon = name.endsWith('.md') ? FiFileText : FiCode;
  return (
    <TiltCard className="graphic-card" degrees={3}>
      <div className="graphic-card-header">
        <span className="dot dot-red" />
        <span className="dot dot-yellow" />
        <span className="dot dot-green" />
        <span className="graphic-card-title">het / workspace</span>
        <button className="editor-copy" onClick={copy} aria-label={'Copy ' + name}>
          {copied === 'Copied' ? <FiCheck /> : <FiCopy />}
          <span role="status">{copied || 'Copy'}</span>
        </button>
      </div>
      <div className="editor-tabs" role="tablist" aria-label="Workspace files">
        {names.map((file, i) => (
          <button
            key={file}
            id={'file-' + file}
            role="tab"
            aria-selected={file === name}
            aria-controls="code-panel"
            tabIndex={file === name ? 0 : -1}
            onKeyDown={(e) => keys(e, i)}
            onClick={() => select(file)}
          >
            {file}
            {file === name && (
              <motion.i layoutId="file-indicator" transition={motionTiming.spring} />
            )}
          </button>
        ))}
      </div>
      <AnimatePresence initial={false} mode="wait">
        <FileView key={name} name={name} alreadyOpened={opened.has(name)} onLeave={remember} />
      </AnimatePresence>
      <div className="editor-status">
        <motion.span key={name} initial={{ opacity: 0.4, y: 2 }} animate={{ opacity: 1, y: 0 }}>
          <Icon />{' '}
          {name.endsWith('.js') ? 'JavaScript' : name.endsWith('.md') ? 'Markdown' : 'JSON'}
        </motion.span>
        <span>CS + AI</span>
      </div>
    </TiltCard>
  );
}
