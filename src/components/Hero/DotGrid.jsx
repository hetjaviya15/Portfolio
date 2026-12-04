import { useEffect, useRef } from 'react';

// The static grid is drawn once. A pointer move wakes the canvas only until the dots settle.
export default function DotGrid({ host, active }) {
  const canvas = useRef(null);
  useEffect(() => {
    if (!active) return;
    const el = canvas.current,
      section = host.current,
      ctx = el.getContext('2d');
    if (!ctx) return;
    const pitch = 25,
      radius = 104,
      offset = 9;
    const moving = new Map();
    let width = 0,
      height = 0,
      frame = 0,
      px = -1000,
      py = -1000;
    function dotPath(x, y, r) {
      ctx.moveTo(x + r, y);
      ctx.arc(x, y, r, 0, Math.PI * 2);
    }
    function draw() {
      frame = 0;
      // Repaint only the small tiles touched by the pointer or still easing home.
      for (const [key, dot] of moving) {
        const dx = dot.x - px,
          dy = dot.y - py,
          distance = Math.hypot(dx, dy);
        const strength = Math.max(0, 1 - distance / radius);
        const force = (strength * strength * 9) / Math.max(1, distance);
        const tx = dx * force,
          ty = dy * force;
        dot.dx += (tx - dot.dx) * 0.19;
        dot.dy += (ty - dot.dy) * 0.19;
        dot.glow += (strength - dot.glow) * 0.19;
        const settled =
          Math.abs(tx - dot.dx) + Math.abs(ty - dot.dy) + Math.abs(strength - dot.glow) < 0.025;
        if (settled) {
          dot.dx = tx;
          dot.dy = ty;
          dot.glow = strength;
        }
        ctx.clearRect(dot.x - 12, dot.y - 12, 24, 24);
        ctx.fillStyle = 'rgba(51,108,171,' + (0.13 + dot.glow * 0.3) + ')';
        ctx.beginPath();
        dotPath(dot.x + dot.dx, dot.y + dot.dy, 0.78 + dot.glow * 0.7);
        ctx.fill();
        if (settled && !strength) moving.delete(key);
        if (!settled && !frame) frame = requestAnimationFrame(draw);
      }
    }
    function wake() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    function resize() {
      width = el.clientWidth;
      height = el.clientHeight;
      const ratio = Math.min(devicePixelRatio, 1.5);
      el.width = Math.round(width * ratio);
      el.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      moving.clear();
      ctx.fillStyle = 'rgba(51,108,171,.13)';
      ctx.beginPath();
      for (let x = offset; x < width; x += pitch)
        for (let y = offset; y < height; y += pitch) dotPath(x, y, 0.78);
      ctx.fill();
    }
    function move(e) {
      if (e.pointerType !== 'mouse') return;
      const box = el.getBoundingClientRect();
      px = e.clientX - box.left;
      py = e.clientY - box.top;
      const firstX = offset + pitch * Math.max(0, Math.ceil((px - radius - offset) / pitch));
      const firstY = offset + pitch * Math.max(0, Math.ceil((py - radius - offset) / pitch));
      for (let x = firstX; x < Math.min(width, px + radius); x += pitch) {
        for (let y = firstY; y < Math.min(height, py + radius); y += pitch) {
          const key = y * width + x;
          if (!moving.has(key)) moving.set(key, { x, y, dx: 0, dy: 0, glow: 0 });
        }
      }
      section.style.setProperty('--light-x', px + 'px');
      section.style.setProperty('--light-y', py + 'px');
      wake();
    }
    function leave() {
      px = -1000;
      py = -1000;
      wake();
    }
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    section.addEventListener('pointermove', move, { passive: true });
    section.addEventListener('pointerleave', leave);
    return () => {
      observer.disconnect();
      section.removeEventListener('pointermove', move);
      section.removeEventListener('pointerleave', leave);
      cancelAnimationFrame(frame);
    };
  }, [active, host]);
  return <canvas ref={canvas} className="hero-dots" aria-hidden="true" />;
}
