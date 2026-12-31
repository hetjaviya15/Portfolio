import { memo, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { motionTiming, useQuietMotion } from '../../motion/settings';
import { FiCalendar, FiTrendingUp } from 'react-icons/fi';

const dayMs = 86400000;
const month = new Intl.DateTimeFormat('en', { month: 'short', timeZone: 'UTC' });

function ChartEmpty({ rating, children }) {
  const Icon = rating ? FiTrendingUp : FiCalendar;
  return (
    <div className="chart-empty">
      <Icon aria-hidden="true" />
      <p>{children}</p>
    </div>
  );
}

const DayCell = memo(function DayCell({ row, tabStop, selected, column, ripple }) {
  const count = row.count;
  return (
    <button
      type="button"
      tabIndex={tabStop ? 0 : -1}
      data-date={row.key}
      data-selected={selected || undefined}
      data-ripple={ripple || undefined}
      data-level={count === 0 ? 0 : count < 3 ? 1 : count < 6 ? 2 : count < 10 ? 3 : 4}
      style={{ '--delay': column * 4 + 'ms' }}
      aria-label={row.key + ', ' + count + ' submissions'}
    />
  );
});

function SubmissionHeatmap({ data, date, choose }) {
  const rows = useMemo(() => {
    if (data?.submissions == null) return [];
    const end = Date.parse(data.updatedAt.slice(0, 10));
    return Array.from({ length: 365 }, (_, i) => {
      const date = new Date(end - (364 - i) * dayMs),
        key = date.toISOString().slice(0, 10);
      return { key, date, count: data.submissions[key] || 0 };
    });
  }, [data]);
  const [inspecting, setInspecting] = useState(false);
  const selected = date ? rows.findIndex((r) => r.key === date) : rows.length - 1;
  const grid = useRef(null);
  const scroll = useRef(null);
  const figure = useRef(null);
  const seen = useInView(figure, { once: true });
  const leading = rows[0]?.date.getUTCDay() || 0;
  const current = rows[selected] ?? rows.at(-1);
  useLayoutEffect(() => {
    const viewport = scroll.current;
    if (!viewport) return undefined;

    const showLatestOnMobile = () => {
      if (window.matchMedia('(max-width: 850px)').matches)
        viewport.scrollLeft = viewport.scrollWidth;
    };

    showLatestOnMobile();
    window.addEventListener('resize', showLatestOnMobile);
    return () => window.removeEventListener('resize', showLatestOnMobile);
  }, [rows]);
  function selectCell(e) {
    const day = e.target.dataset.date;
    if (day) choose(day);
  }
  function move(e) {
    const i = rows.findIndex((row) => row.key === e.target.dataset.date);
    if (i < 0) return;
    const moves = { ArrowRight: 7, ArrowLeft: -7, ArrowDown: 1, ArrowUp: -1, Home: -365, End: 365 };
    if (!(e.key in moves)) return;
    e.preventDefault();
    const next = Math.max(0, Math.min(rows.length - 1, i + moves[e.key]));
    grid.current.querySelectorAll('button')[next]?.focus();
  }
  return (
    <figure ref={figure} className={seen ? 'heat-figure chart-visible' : 'heat-figure'}>
      <figcaption>
        Submission activity <small>365 days · UTC</small>
      </figcaption>
      {!current ? (
        <ChartEmpty>Submission counts haven’t been shared.</ChartEmpty>
      ) : (
        <>
          <div className="heat-scroll" ref={scroll}>
            <div className="heat-wrap">
              <div className="heat-months" aria-hidden="true">
                {rows
                  .filter((r) => r.date.getUTCDate() === 1)
                  .map((r) => {
                    const col = Math.floor((leading + rows.indexOf(r)) / 7);
                    return (
                      col < 51 && (
                        <span key={r.key} style={{ gridColumn: col + 1 }}>
                          {month.format(r.date)}
                        </span>
                      )
                    );
                  })}
              </div>
              <div className="weekdays" aria-hidden="true">
                <span>Mon</span>
                <span>Wed</span>
                <span>Fri</span>
              </div>
              <div
                ref={grid}
                className="heat-grid"
                onPointerEnter={() => setInspecting(true)}
                onPointerLeave={() => setInspecting(false)}
                onPointerOver={selectCell}
                onClick={selectCell}
                onKeyDown={move}
                onFocus={(e) => {
                  setInspecting(true);
                  selectCell(e);
                }}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget)) setInspecting(false);
                }}
                role="group"
                aria-label="Daily submissions. Use arrow keys to explore."
              >
                {Array.from({ length: leading }, (_, i) => (
                  <i key={i} />
                ))}
                {rows.map((r, i) => (
                  <DayCell
                    key={r.key}
                    row={r}
                    tabStop={i === (selected < 0 ? rows.length - 1 : selected)}
                    selected={i === selected}
                    column={Math.floor((i + leading) / 7)}
                    ripple={
                      Boolean(date) &&
                      selected >= 0 &&
                      i !== selected &&
                      Math.abs(
                        Math.floor((i + leading) / 7) - Math.floor((selected + leading) / 7)
                      ) <= 1 &&
                      Math.abs(((i + leading) % 7) - ((selected + leading) % 7)) <= 1
                    }
                  />
                ))}
              </div>
              {inspecting && selected >= 0 && (
                <div
                  aria-hidden="true"
                  className="heat-tip"
                  style={{ '--column': Math.floor((selected + leading) / 7) }}
                >
                  {current.key} · {current.count}{' '}
                  {current.count === 1 ? 'submission' : 'submissions'}
                </div>
              )}
            </div>
          </div>
          <label className="heat-date">
            Inspect date{' '}
            <input
              type="date"
              aria-label="Inspect submission date"
              value={selected < 0 ? '' : current.key}
              min={rows[0].key}
              max={rows.at(-1).key}
              onChange={(e) => {
                if (rows.some((r) => r.key === e.target.value)) choose(e.target.value);
              }}
            />
          </label>
          <div className="chart-readout">
            <motion.span
              key={current.key}
              initial={{ opacity: 0.55, y: 2 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: motionTiming.micro }}
            >
              {selected < 0
                ? 'The selected contest falls outside this 365-day calendar.'
                : current.key +
                  ' · ' +
                  current.count +
                  (current.count === 1 ? ' submission' : ' submissions')}
            </motion.span>
            <div
              className="heat-legend"
              aria-label="Daily submission ranges: 0, 1–2, 3–5, 6–9, 10 or more"
            >
              <small>0</small>
              {[0, 1, 2, 3, 4].map((n) => (
                <i key={n} data-level={n} />
              ))}
              <small>10+</small>
            </div>
          </div>
        </>
      )}
    </figure>
  );
}

function RatingChart({ data, selection, choose, range, setRange }) {
  const history = data?.ratings;
  const end = Date.parse(history?.at(-1)?.date);
  const ratings = useMemo(
    () =>
      range && history
        ? history.filter((p) => Date.parse(p.date) >= end - (range - 1) * dayMs)
        : history,
    [history, range, end]
  );
  const periods = [90, 365].filter((n) =>
    history?.some((p) => Date.parse(p.date) < end - (n - 1) * dayMs)
  );
  const quiet = useQuietMotion();
  const match = selection
    ? ratings?.findIndex(
        (p) =>
          p.date === selection.day &&
          (selection.name ? p.name === selection.name : p.dateKind !== 'rating-update')
      )
    : -1;
  const active = selection ? match : (ratings?.length || 0) - 1;
  const point = ratings?.[active];
  function selectPoint(i) {
    const p = ratings[i];
    choose({ day: p.date, name: p.name, contest: p.dateKind !== 'rating-update' });
  }
  const geometry = useMemo(() => {
    if (!ratings?.length) return null;
    const values = ratings.map((p) => p.rating);
    const low = Math.floor(Math.min(...values) / 100) * 100,
      high = Math.max(low + 100, Math.ceil(Math.max(...values) / 100) * 100);
    const start = Date.parse(ratings[0].date),
      span = Date.parse(ratings.at(-1).date) - start;
    const coords = ratings.map((p) => [
      span ? 48 + ((Date.parse(p.date) - start) / span) * 464 : 280,
      131 - ((p.rating - low) / (high - low)) * 109,
    ]);
    const d = coords.map(([x, y], i) => (i ? 'L' : 'M') + x + ' ' + y).join(' ');
    const peakIndex = values.indexOf(Math.max(...values));
    const area = d + ' L' + coords.at(-1)[0] + ' 131 L' + coords[0][0] + ' 131 Z';
    return { values, low, high, coords, d, peakIndex, area };
  }, [ratings]);
  let plot;
  if (ratings?.length) {
    const { values, low, high, coords, d, peakIndex, area } = geometry;
    plot = (
      <>
        <div className="rating-scroll">
          <svg
            key={range}
            className="rating-svg"
            onPointerMove={(e) => {
              if (e.pointerType !== 'mouse') return;
              const rect = e.currentTarget.getBoundingClientRect();
              const x = ((e.clientX - rect.left) / rect.width) * 530;
              if (x < 45 || x > 518) return;
              const i = coords.reduce(
                (best, pos, j) => (Math.abs(pos[0] - x) < Math.abs(coords[best][0] - x) ? j : best),
                0
              );
              if (i !== active) selectPoint(i);
            }}
            viewBox="0 0 530 160"
            role="img"
            aria-label={`${ratings.length} rated contests. Current rating ${
              ratings.at(-1).rating
            }, peak rating ${Math.max(...values)}.`}
          >
            {[high, (high + low) / 2, low].map((val, i) => (
              <motion.g
                key={i}
                initial={{ opacity: 0.35 }}
                whileInView={{ opacity: 1 }}
                transition={{ delay: quiet ? 0 : i * 0.05 }}
                viewport={{ once: true }}
              >
                <text x="1" y={26 + i * 54.5}>
                  {val}
                </text>
                <line x1="45" x2="515" y1={22 + i * 54.5} y2={22 + i * 54.5} />
              </motion.g>
            ))}
            <motion.path
              d={area}
              fill="var(--platform)"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 0.075 }}
              viewport={{ once: true }}
              transition={{ duration: quiet ? 0 : 0.5, delay: quiet ? 0 : 0.35 }}
            />
            {point && (
              <motion.line
                className="rating-crosshair"
                x1="0"
                x2="0"
                y1="19"
                y2="131"
                animate={{ x: coords[active][0] }}
                initial={false}
                transition={quiet ? { duration: 0 } : motionTiming.spring}
              />
            )}
            <motion.path
              d={d}
              fill="none"
              stroke="var(--platform)"
              strokeWidth="2.5"
              initial={quiet ? false : { pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            />
            <motion.g
              initial={quiet ? false : { opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: quiet ? 0 : 0.76, duration: 0.22 }}
            >
              {coords.map(([cx, cy], i) => (
                <g key={i} onPointerEnter={() => selectPoint(i)} onClick={() => selectPoint(i)}>
                  {i === peakIndex && (
                    <circle
                      cx={cx}
                      cy={cy}
                      r="7"
                      fill="none"
                      stroke="var(--platform)"
                      strokeWidth="1.4"
                    >
                      <title>Peak in this history · {values[i]}</title>
                    </circle>
                  )}
                  <circle cx={cx} cy={cy} r={active === i ? 5 : 2.7} fill="var(--platform)" />
                  <circle cx={cx} cy={cy} r="9" fill="transparent">
                    <title>
                      {ratings[i].name} · {ratings[i].rating}
                    </title>
                  </circle>
                </g>
              ))}
            </motion.g>
            {selection && point && (
              <motion.g
                aria-hidden="true"
                className="rating-tip"
                initial={false}
                animate={{
                  x: Math.max(68, Math.min(494, coords[active][0])),
                  y: Math.max(15, coords[active][1] - 12),
                }}
                transition={quiet ? { duration: 0 } : motionTiming.spring}
              >
                <rect x="-22" y="-14" width="44" height="18" rx="4" />
                <text textAnchor="middle" y="-1">
                  {Math.round(point.rating)}
                </text>
              </motion.g>
            )}
            <text x="46" y="155">
              {ratings[0].date}
            </text>
            {ratings.length > 1 && (
              <text x="515" y="155" textAnchor="end">
                {ratings.at(-1).date}
              </text>
            )}
          </svg>
        </div>
        <label className="contest-picker">
          Inspect contest{' '}
          <select value={active} onChange={(e) => selectPoint(Number(e.target.value))}>
            {!point && (
              <option value={-1} disabled>
                Choose a rated contest
              </option>
            )}
            {ratings.map((p, i) => (
              <option key={i} value={i}>
                {p.name} · {p.date}
              </option>
            ))}
          </select>
        </label>
        {point ? (
          <motion.p
            key={active}
            className="rating-readout"
            aria-live="polite"
            initial={{ opacity: 0.55, y: 2 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: motionTiming.micro }}
          >
            <strong>{Math.round(point.rating).toLocaleString()} rating</strong> · {point.name} ·{' '}
            {point.dateKind === 'rating-update' ? 'Rating updated ' : ''}
            {point.date}
            {active === peakIndex && ' · Peak in this history'}
            {point.change != null && ' · ' + (point.change > 0 ? '+' : '') + point.change}
          </motion.p>
        ) : (
          <p className="rating-readout" role="status">
            No matching rated contest recorded on {selection.day} in this range.
          </p>
        )}
      </>
    );
  }
  return (
    <figure className="rating-figure">
      <figcaption>
        Contest rating history <small>Rating by date</small>
      </figcaption>
      {periods.length > 0 && (
        <div className="rating-ranges" aria-label="Rating history period" role="group">
          {[0, ...periods].map((n) => (
            <button key={n} aria-pressed={range === n} onClick={() => setRange(n)}>
              {n ? n + 'd to latest' : 'All contests'}
            </button>
          ))}
        </div>
      )}
      {plot || (
        <ChartEmpty rating>
          {Array.isArray(ratings)
            ? 'No rated contests recorded.'
            : 'Contest ratings haven’t been shared.'}
        </ChartEmpty>
      )}
    </figure>
  );
}

export default function ActivityCharts({ data }) {
  const [selection, setSelection] = useState(null),
    [range, setRange] = useState(0);
  function selectDay(day) {
    if (range && Date.parse(day) < Date.parse(data.ratings?.at(-1)?.date) - (range - 1) * dayMs)
      setRange(0);
    setSelection((old) => (old?.day === day && !old.name ? old : { day, contest: true }));
  }
  return (
    <div className="charts">
      <SubmissionHeatmap
        data={data}
        date={selection?.contest ? selection.day : null}
        choose={selectDay}
      />
      <RatingChart
        data={data}
        selection={selection}
        choose={setSelection}
        range={range}
        setRange={(n) => {
          setRange(n);
          setSelection(null);
        }}
      />
    </div>
  );
}
