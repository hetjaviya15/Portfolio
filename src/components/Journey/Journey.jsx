import { sectionLabel } from '../../data/socialLinks';
import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { FiArrowUpRight } from 'react-icons/fi';
import { SiLeetcode, SiCodeforces } from 'react-icons/si';
import { codingProfiles } from '../../data/codingProfiles';
import { ACTIVITY_REFRESH_MS, getProfileUrl, loadActivity } from '../../data/codingActivity';
import AnimatedCounter from '../../motion/AnimatedCounter';
import { SectionTransition } from '../../motion/Surface';
import SectionHeading, { AnimatedText } from '../shared/SectionHeading';
import ActivityCharts from './ActivityCharts';
import './Journey.css';

const labels = {
  solved: 'Problems solved',
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
  currentRating: 'Current rating',
  peakRating: 'Peak rating',
  contests: 'Rated contests',
  activeDays: 'Active days (365 days)',
  streak: 'Longest streak (365 days)',
  rank: 'Current rank',
  maxRank: 'Highest rank',
};
const fields = {
  leetcode: [
    'solved',
    'easy',
    'medium',
    'hard',
    'currentRating',
    'peakRating',
    'contests',
    'activeDays',
    'streak',
  ],
  codeforces: [
    'currentRating',
    'peakRating',
    'solved',
    'rank',
    'maxRank',
    'contests',
    'activeDays',
  ],
};

function PlatformStats({ platform, stats }) {
  const available = fields[platform].filter((key) => stats?.[key] != null);
  if (!available.length) return null;
  return (
    <dl className="activity-stats">
      {available.map((key, i) => (
        <motion.div
          key={key}
          data-stat={key}
          initial={{ opacity: 0, y: 5 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.035 }}
          viewport={{ once: true }}
        >
          <dt>
            {platform === 'codeforces' && key === 'solved' ? 'Unique problems solved' : labels[key]}
          </dt>
          <dd>
            <AnimatedCounter value={stats[key]} />
            {['easy', 'medium', 'hard'].includes(key) && stats.solved > 0 && (
              <motion.i
                aria-hidden="true"
                className="difficulty-mark"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: Math.min(1, stats[key] / stats.solved) }}
                viewport={{ once: true }}
              />
            )}
          </dd>
        </motion.div>
      ))}
    </dl>
  );
}

function PlatformChapter({ platform, name, Icon }) {
  const [report, setReport] = useState({ status: 'loading', data: null });
  const [refreshing, setRefreshing] = useState(false);
  const refresh = useRef(null);
  useEffect(() => {
    const controller = new AbortController();
    let timer, pending = false, nextCheck = 0;
    async function check(force = false) {
      if (pending || document.hidden || (!force && Date.now() < nextCheck)) return;
      clearTimeout(timer);
      pending = true;
      setRefreshing(true);
      try {
        const result = await loadActivity(platform, { signal: controller.signal, force });
        if (controller.signal.aborted) return;
        setReport(result);
        nextCheck = result.refreshAt ?? Date.now() + ACTIVITY_REFRESH_MS;
      } catch {
        if (controller.signal.aborted) return;
        nextCheck = Date.now() + ACTIVITY_REFRESH_MS;
        setReport(previous => ({
          ...previous, status: 'unavailable', message: 'This profile is temporarily unavailable.',
        }));
      } finally {
        if (!controller.signal.aborted) {
          pending = false;
          setRefreshing(false);
          timer = setTimeout(check, Math.max(1000, nextCheck - Date.now()));
        }
      }
    }
    const onVisibility = () => { if (!document.hidden) void check(); };
    refresh.current = () => check(true);
    void check();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      controller.abort();
      clearTimeout(timer);
      refresh.current = null;
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [platform]);
  const { status, data, message } = report,
    url = getProfileUrl(platform, codingProfiles[platform].handle);
  return (
    <article id={platform} className={'practice-chapter ' + platform} aria-label={name + ' activity'}>
      <SectionTransition className="chapter-rule" />
      <header className="chapter-head">
        <div className="platform-title">
          <motion.span
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            {platform === 'codeforces' && (
              <svg aria-hidden="true" width="0" height="0" style={{ position: 'absolute' }}>
                <defs>
                  <linearGradient id="cf-colors">
                    <stop offset="30%" stopColor="#e4a02d" />
                    <stop offset="30%" stopColor="#2274ad" />
                    <stop offset="65%" stopColor="#2274ad" />
                    <stop offset="65%" stopColor="#c14944" />
                  </linearGradient>
                </defs>
              </svg>
            )}
            <Icon
              aria-hidden="true"
              fill={platform === 'codeforces' ? 'url(#cf-colors)' : 'currentColor'}
            />
          </motion.span>
          <h3>
            <AnimatedText>{name}</AnimatedText>
          </h3>
        </div>
        <div className="source-note">
          {url && (
            <a className="profile-handle" href={url} target="_blank" rel="noreferrer"
              aria-label={`View ${name} profile for ${codingProfiles[platform].handle}`}>
              @{codingProfiles[platform].handle} <FiArrowUpRight aria-hidden="true" />
            </a>
          )}
          {url && status !== 'loading' && (
            <div className="refresh-note">
              {data && <time dateTime={data.updatedAt}>Checked {data.updatedAt.slice(0, 16).replace('T', ' ')} UTC</time>}
              <button type="button" disabled={refreshing} onClick={() => refresh.current?.()}
                aria-label={`Refresh ${name} activity`}>
                {refreshing ? 'Refreshing…' : 'Refresh'}
              </button>
            </div>
          )}
        </div>
      </header>
      {status === 'loading' ? (
        <motion.div
          initial={{ opacity: 0.45 }}
          animate={{ opacity: 1 }}
          className="report-loading"
          role="status"
        >
          Loading activity…
        </motion.div>
      ) : (
        <>
          {message && (
            <div className="report-state" role="status">
              {message}
            </div>
          )}
          <PlatformStats platform={platform} stats={data?.stats} />
          <ActivityCharts data={data} />
        </>
      )}
    </article>
  );
}

export default function Journey() {
  return (
    <section id="journey" className="section practice">
      <div className="container">
        <SectionHeading eyebrow={sectionLabel('journey', 'THE PRACTICE')} title="Better with every submission.">
          Learning to think, not just learning to code.
        </SectionHeading>
        <PlatformChapter platform="leetcode" name="LeetCode" Icon={SiLeetcode} />
        <PlatformChapter platform="codeforces" name="Codeforces" Icon={SiCodeforces} />
        <div className="practice-end">
          <strong>Progress is a process.</strong>
          <span>KEEP BUILDING.</span>
        </div>
      </div>
    </section>
  );
}
