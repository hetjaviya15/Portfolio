import { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import { FiPause, FiPlay } from 'react-icons/fi';
import { marqueeTechnologies } from '../../data/technologies';
import { usePageVisible, useQuietMotion } from '../../motion/settings';

const middle = Math.ceil(marqueeTechnologies.length / 2);
const rows = [marqueeTechnologies.slice(0, middle), marqueeTechnologies.slice(middle)];

export default function TechnologyMarquee() {
  const root = useRef(null),
    tracks = useRef([]);
  const [paused, setPaused] = useState(false),
    [hover, setHover] = useState(false),
    [focus, setFocus] = useState(false);
  const visible = useInView(root),
    page = usePageVisible(),
    quiet = useQuietMotion();
  const players = useRef([]);
  useEffect(() => {
    if (quiet) return;
    players.current = tracks.current.map((el, i) =>
      el.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-50%)' }], {
        duration: 65000,
        iterations: Infinity,
        direction: i ? 'reverse' : 'normal',
      })
    );
    return () => {
      players.current.forEach((p) => p.cancel());
      players.current = [];
    };
  }, [quiet]);
  useEffect(() => {
    if (quiet) return;
    const animations = players.current;
    if (!visible || !page) {
      animations.forEach((p) => p.pause());
      return;
    }
    const target = paused || hover || focus ? 0 : 1;
    let frame;
    function advance() {
      let moving = false;
      for (const p of animations) {
        const delta = target - p.playbackRate;
        p.playbackRate = Math.abs(delta) < 0.025 ? target : p.playbackRate + delta * 0.18;
        if (p.playbackRate === 0) p.pause();
        else if (p.playState !== 'running') p.play();
        moving ||= p.playbackRate !== target;
      }
      if (moving) frame = requestAnimationFrame(advance);
    }
    advance();
    return () => cancelAnimationFrame(frame);
  }, [visible, page, paused, hover, focus, quiet]);
  return (
    <div
      className="tech-ribbon"
      ref={root}
      role="region"
      aria-label="Technology marquee"
      onPointerEnter={(e) => setHover(e.pointerType === 'mouse')}
      onPointerLeave={() => setHover(false)}
      onFocus={() => setFocus(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocus(false);
      }}
    >
      <div className="ribbon-mask">
        {rows.map((row, i) => (
          <div
            className="ribbon-track"
            key={i}
            ref={(el) => {
              tracks.current[i] = el;
            }}
          >
            {[0, 1].map((copy) => (
              <ul key={copy} aria-hidden={copy === 1 || undefined}>
                {row.map(({ name, icon: Icon, color }) => (
                  <li key={name}>
                    <Icon aria-hidden="true" style={{ color }} />
                    {name}
                  </li>
                ))}
              </ul>
            ))}
          </div>
        ))}
      </div>
      {!quiet && (
        <button
          className="ribbon-pause"
          aria-label={paused ? 'Resume technology marquee' : 'Pause technology marquee'}
          onClick={() => setPaused(!paused)}
        >
          {paused ? <FiPlay /> : <FiPause />}
        </button>
      )}
    </div>
  );
}
