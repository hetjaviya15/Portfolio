import { useEffect, useRef, useState } from 'react';
import { motion, useIsPresent } from 'framer-motion';
import {
  FiArrowUpRight,
  FiCommand,
  FiCornerDownLeft,
  FiHash,
  FiSearch,
  FiTerminal,
  FiX,
} from 'react-icons/fi';
import { socialLinks } from '../../data/socialLinks';
import { motionTiming, useAmbientPaused, usePanelMotion } from '../../motion/settings';
import useDialog from '../../motion/useDialog';
import DeveloperTerminal from './DeveloperTerminal';
import './Workspace.css';

const actions = [
  ['Go to Home', 'home'],
  ['Go to About', 'about'],
  ['Explore Tech Stack', 'skills'],
  ['View Featured Projects', 'projects'],
  ['Open All Projects', 'archive'],
  ['View Coding Journey', 'journey'],
  ['View LeetCode', 'leetcode'],
  ['View Codeforces', 'codeforces'],
  ['Let’s Connect', 'contact'],
  ['Open GitHub', 'github'],
  ['Open LinkedIn', 'linkedin'],
  ['Open Developer Terminal', 'terminal'],
  ['Back to Top', 'home'],
];
function Palette({ choose }) {
  const [query, setQuery] = useState(''),
    [index, setIndex] = useState(0);
  const paused = useAmbientPaused();
  const items = [
    ...actions,
    [paused ? 'Resume decorative motion' : 'Pause decorative motion', 'motion'],
  ].filter(([label]) =>
    label.toLowerCase().replace('’', "'").includes(query.trim().toLowerCase().replace('’', "'"))
  );
  const list = useRef(null);
  useEffect(() => {
    list.current?.children[index]?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }, [index]);
  function key(e) {
    if (!items.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      setIndex((index + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length);
    } else if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
      e.preventDefault();
      choose(items[index][1]);
    }
  }
  return (
    <>
      <div className="command-search">
        <FiSearch />
        <input
          autoFocus
          role="combobox"
          aria-label="Search commands"
          aria-autocomplete="list"
          aria-expanded="true"
          aria-controls="commands"
          aria-activedescendant={items.length ? 'cmd-' + index : undefined}
          placeholder="Search commands…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIndex(0);
          }}
          onKeyDown={key}
        />
      </div>
      <ul ref={list} id="commands" role="listbox" aria-label="Portfolio commands">
        {items.map(([label, id], i) => (
          <motion.li
            role="option"
            aria-selected={index === i}
            id={'cmd-' + i}
            key={label}
            onPointerMove={() => setIndex(i)}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => choose(id)}
            initial={{ opacity: 0.35, x: -3 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.14, delay: Math.min(i, 5) * 0.016 }}
          >
            {index === i && (
              <motion.i layoutId="command-highlight" transition={motionTiming.spring} />
            )}
            {id === 'terminal' ? <FiTerminal /> : socialLinks[id] ? <FiArrowUpRight /> : <FiHash />}
            <span>{label}</span>
            {index === i && <FiCornerDownLeft />}
          </motion.li>
        ))}
      </ul>
      {!items.length && (
        <p className="command-empty" role="status">
          No matching commands.
        </p>
      )}
      <div className="command-hint">
        ↑ ↓ Select <span>↵ Open</span>
        <span>Esc Close</span>
      </div>
    </>
  );
}
export default function Workspace({ mode, opener, onClose, onCommand, afterClose }) {
  const ref = useRef(null);
  const panelMotion = usePanelMotion(14, 0.98);
  const present = useIsPresent();
  useDialog(ref, opener, afterClose);
  useEffect(() => {
    ref.current.querySelector('input')?.focus({ preventScroll: true });
  }, [mode]);
  return (
    <motion.dialog
      ref={ref}
      className={'workspace ' + mode}
      aria-labelledby="workspace-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target !== ref.current) return;
        const box = ref.current.getBoundingClientRect();
        if (
          e.clientX < box.left ||
          e.clientX > box.right ||
          e.clientY < box.top ||
          e.clientY > box.bottom
        )
          onClose();
      }}
      data-closing={!present || undefined}
      {...panelMotion}
    >
      <header>
        {mode === 'terminal' ? <FiTerminal /> : <FiCommand />}
        <h2 id="workspace-title">
          {mode === 'terminal' ? 'Developer terminal' : 'Command palette'}
        </h2>
        <button type="button" aria-label="Close workspace" onClick={onClose}>
          <FiX />
        </button>
      </header>
      {mode === 'terminal' ? <DeveloperTerminal /> : <Palette choose={onCommand} />}
    </motion.dialog>
  );
}
