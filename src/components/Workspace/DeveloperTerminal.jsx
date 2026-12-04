import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FiX } from 'react-icons/fi';
import { exploring, stations } from '../../data/technologies';
import { projects } from '../../data/projects';
import { socialLinks } from '../../data/socialLinks';
import { codingProfiles } from '../../data/codingProfiles';
import { getProfileUrl } from '../../data/codingActivity';
import { usePanelMotion } from '../../motion/settings';
import TextScramble from '../../motion/TextScramble';

const commands = [
  'help', 'ls', 'pwd', 'cat about', 'cat skills', 'cat projects',
  'about',
  'skills',
  'projects',
  'contact',
  'github',
  'linkedin',
  'leetcode',
  'codeforces',
  'whoami',
  'date',
  'clear',
  'theme',
  'sudo coffee',
  'easteregg',
];
function output(command) {
  switch (command) {
    case 'ls': return 'about    skills    projects';
    case 'pwd': return '/home/het/portfolio';
    case 'cat about': return output('about');
    case 'cat skills': return output('skills');
    case 'cat projects': return output('projects');
    case 'help':
      return commands.join('  ·  ');
    case 'whoami':
      return 'Het Javiya · Full-Stack Developer · CS & AI undergraduate';
    case 'about':
      return (
        'B.Tech in CS & AI at Newton School of Technology, Rishihood University. Exploring ' +
        exploring.join(', ') +
        '.'
      );
    case 'skills':
      return stations.map((s) => s.name + ' / ' + s.tools.map((t) => t.name).join(', ')).join('\n');
    case 'projects':
      return projects.map((p) => (
        <a key={p.id} href={p.github} target="_blank" rel="noreferrer">
          {p.name} · {p.category} ↗
        </a>
      ));
    case 'contact':
      return <a href={'mailto:' + socialLinks.email}>{socialLinks.email}</a>;
    case 'github':
    case 'linkedin':
      return (
        <a href={socialLinks[command]} target="_blank" rel="noreferrer">
          {socialLinks[command]} ↗
        </a>
      );
    case 'leetcode':
    case 'codeforces': {
      const url = getProfileUrl(command, codingProfiles[command].handle);
      return url ? (
        <a href={url} target="_blank" rel="noreferrer">
          {url} ↗
        </a>
      ) : (
        'Profile is not connected.'
      );
    }
    case 'date':
      return new Date().toLocaleString();
    case 'theme':
      return 'The portfolio uses its light theme. The editor and terminal use dark surfaces.';
    case 'sudo coffee':
      return 'Coffee dependency not found.\nPlease refill and try again.';
    case 'easteregg':
      return 'Hidden layer unlocked.';
    default:
      return 'Unknown command. Type help to see available commands.';
  }
}
export default function DeveloperTerminal() {
  const eggMotion = usePanelMotion(6);
  const [value, setValue] = useState(''),
    [entries, setEntries] = useState([]),
    [egg, setEgg] = useState(false);
  const history = useRef([]),
    index = useRef(0),
    saved = useRef(''),
    seq = useRef(0),
    log = useRef(null),
    field = useRef(null);
  useEffect(() => {
    log.current.scrollTop = log.current.scrollHeight;
  }, [entries, egg]);
  function submit(e) {
    e.preventDefault();
    const raw = value.trim();
    if (!raw) return;
    const cmd = raw.toLowerCase().replace(/\s+/g, ' ');
    history.current = [...history.current.slice(-99), raw];
    index.current = history.current.length;
    saved.current = '';
    setValue('');
    if (cmd === 'clear') {
      setEntries([]);
      setEgg(false);
      return;
    }
    if (cmd === 'easteregg') setEgg(true);
    const entry = { id: ++seq.current, input: raw, result: output(cmd) };
    setEntries((old) => [...old.slice(-99), entry]);
  }
  function key(e) {
    if (e.ctrlKey && e.key.toLowerCase() === 'l') {
      e.preventDefault(); setEntries([]); setEgg(false); return;
    }
    if (e.ctrlKey && e.key.toLowerCase() === 'c' && value && !window.getSelection()?.toString()) {
      e.preventDefault();
      const entry = { id: ++seq.current, input: value + ' ^C', result: '' };
      setEntries(old => [...old.slice(-99), entry]); setValue(''); index.current = history.current.length; return;
    }
    const past = history.current;
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      if (index.current === past.length) saved.current = value;
      index.current = Math.min(
        past.length,
        Math.max(0, index.current + (e.key === 'ArrowUp' ? -1 : 1))
      );
      setValue(past[index.current] ?? saved.current);
    } else if (e.key === 'Tab' && !e.shiftKey && value.trim()) {
      const matches = commands.filter((c) => c.startsWith(value.toLowerCase()));
      if (matches.length === 1 && matches[0] !== value) {
        e.preventDefault();
        setValue(matches[0]);
      }
    }
  }
  return (
    <>
      <div className="term-scan" aria-hidden="true">
        1010 / 0101 / 0011 / 1100
      </div>
      <div className="term-scroll" ref={log} role="log" aria-label="Terminal output">
        <p className="term-hint">
          Portfolio shell · Type <b>help</b> for commands.
        </p>
        <AnimatePresence initial={false}>
          {entries.map((entry) => (
            <motion.div
              key={entry.id}
              className="term-entry"
              initial={{ opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.08 } }}
            >
              <b><span className="shell-user">het@portfolio</span>:~$ {entry.input}</b>
              <div>{entry.result}</div>
            </motion.div>
          ))}
        </AnimatePresence>
        <AnimatePresence>
        {egg && (
          <motion.div className="terminal-egg" {...eggMotion}>
            <strong>
              <TextScramble>Curiosity unlocked.</TextScramble>
            </strong>
            <p>There is always something new to build.</p>
            <button
              aria-label="Dismiss Easter egg"
              onClick={() => {
                setEgg(false);
                field.current.focus();
              }}
            >
              <FiX />
            </button>
          </motion.div>
        )}
        </AnimatePresence>
      </div>
      <form className="terminal-entry" onSubmit={submit}>
        <span className="shell-prompt" aria-hidden="true"><span className="shell-user">het@portfolio</span>:~$</span>
        <input
          ref={field}
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={key}
          maxLength={240}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          aria-label="Terminal command"
          placeholder="Type a command"
        />
        <button type="submit">Run</button>
      </form>
    </>
  );
}
