'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useAnimate, useReducedMotion } from 'motion/react';

// Set to true in production to play the intro only once per browser session.
const PLAY_ONCE_PER_SESSION = true;
const SESSION_KEY = 'livora_intro_seen';

const BADGE_SIZE = 48;
const HALF_BADGE = BADGE_SIZE / 2;
const BALL_SIZE = 24;
const HALF_BALL = BALL_SIZE / 2;

const BADGES = [
  { id: 1, type: 'sofa', bg: '#F5ECDC', fg: '#0A2947' },
  { id: 2, type: 'lamp', bg: '#E2C275', fg: '#0A2947' },
  { id: 3, type: 'plant', bg: '#9CAF88', fg: '#0A2947' },
  { id: 4, type: 'chair', bg: '#C97A5B', fg: '#FFFFFF' },
  { id: 5, type: 'table', bg: '#E8D8BC', fg: '#0A2947' },
  { id: 6, type: 'bed', bg: '#6E94B8', fg: '#FFFFFF' },
  { id: 7, type: 'clock', bg: '#A47148', fg: '#FFFFFF' },
  { id: 8, type: 'sofa', bg: '#9CAF88', fg: '#0A2947' },
  { id: 9, type: 'chair', bg: '#F5ECDC', fg: '#0A2947' },
  { id: 10, type: 'lamp', bg: '#C97A5B', fg: '#FFFFFF' },
  { id: 11, type: 'plant', bg: '#E2C275', fg: '#0A2947' },
  { id: 12, type: 'table', bg: '#6E94B8', fg: '#FFFFFF' },
  { id: 13, type: 'bed', bg: '#E8D8BC', fg: '#0A2947' },
  { id: 14, type: 'clock', bg: '#F5ECDC', fg: '#0A2947' },
  { id: 15, type: 'chair', bg: '#A47148', fg: '#FFFFFF' },
];

// 5-row inverted triangle (1 + 2 + 3 + 4 + 5 = 15) centered around (0, -10)
// Row 0 (apex) at y = +82 (bottom edge +106), Row 4 (top base) at y = -102
const TRIANGLE_POSITIONS = (() => {
  const positions = [];
  const gapX = 54;
  const gapY = 46;
  const rows = [1, 2, 3, 4, 5];
  let idx = 0;
  rows.forEach((count, rowIdx) => {
    const y = (2 - rowIdx) * gapY - 10;
    for (let col = 0; col < count; col += 1) {
      const x = (col - (count - 1) / 2) * gapX;
      positions[idx] = { x, y };
      idx += 1;
    }
  });
  return positions;
})();

// Large outer circle (radius 168px) centered at (0, 0)
const CIRCLE_POSITIONS = BADGES.map((_, idx) => {
  const angle = (idx / BADGES.length) * Math.PI * 2 - Math.PI / 2;
  const radius = 168;
  return {
    x: Math.cos(angle) * radius,
    y: Math.sin(angle) * radius,
  };
});

function FurnitureIcon({ type, color }) {
  const common = {
    stroke: color,
    strokeWidth: '1.8',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  };

  switch (type) {
    case 'sofa':
      return (
        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
          <path d="M5 11V8.5C5 7.12 6.12 6 7.5 6h9C17.88 6 19 7.12 19 8.5V11" {...common} />
          <path d="M3 12.5C3 11.4 3.9 10.5 5 10.5s2 .9 2 2V15h10v-2.5c0-1.1.9-2 2-2s2 .9 2 2V16a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 16v-3.5Z" {...common} />
          <path d="M6 17.5V19.5M18 17.5V19.5" {...common} />
        </svg>
      );
    case 'chair':
      return (
        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
          <path d="M7 12V7.5C7 6.12 8.12 5 9.5 5h5C15.88 5 17 6.12 17 7.5V12" {...common} />
          <path d="M5.5 12h13v3.5a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1V12Z" {...common} />
          <path d="M8 16.5L7 20M16 16.5L17 20" {...common} />
        </svg>
      );
    case 'lamp':
      return (
        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
          <path d="M8 4h8l1.8 5.5H6.2L8 4Z" {...common} />
          <path d="M12 9.5V20M8.5 20h7" {...common} />
        </svg>
      );
    case 'table':
      return (
        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
          <path d="M3.5 9.5h17v2.5h-17V9.5Z" {...common} />
          <path d="M6 12v7M18 12v7M9 12v4.5M15 12v4.5" {...common} />
        </svg>
      );
    case 'plant':
      return (
        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
          <path d="M8.5 14h7l-1 6h-5l-1-6Z" {...common} />
          <path d="M12 14V7M12 11c-2.5-.5-4-2.2-3.8-4.2 1.8.2 3.3 1.7 3.8 4.2ZM12 9.5c2.5-.5 4-2.2 3.8-4.2-1.8.2-3.3 1.7-3.8 4.2Z" {...common} />
        </svg>
      );
    case 'bed':
      return (
        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
          <path d="M4 17V8.5C4 7.67 4.67 7 5.5 7h13c.83 0 1.5.67 1.5 1.5V17" {...common} />
          <path d="M3 13.5h18V17H3v-3.5ZM7 10.5h3.5V13H7v-2.5ZM13.5 10.5H17V13h-3.5v-2.5Z" {...common} />
          <path d="M4 17v2M20 17v2" {...common} />
        </svg>
      );
    case 'clock':
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
          <circle cx="12" cy="12" r="7.5" {...common} />
          <path d="M12 8v4l2.8 1.8" {...common} />
        </svg>
      );
  }
}

export default function Intro() {
  const prefersReducedMotion = useReducedMotion();
  const [scope, animate] = useAnimate();
  const [visible, setVisible] = useState(false);
  const skippedRef = useRef(false);

  const curtainFoldsStyle = {
    backgroundColor: '#0A2947',
    backgroundImage:
      'repeating-linear-gradient(90deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 10px, rgba(0,0,0,0.18) 26px, rgba(255,255,255,0.02) 42px, rgba(0,0,0,0.11) 58px)',
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (PLAY_ONCE_PER_SESSION && sessionStorage.getItem(SESSION_KEY)) {
      delete document.documentElement.dataset.livoraIntro;
      return;
    }

    setVisible(true);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !visible) return undefined;

    delete document.documentElement.dataset.livoraIntro;

    let effectCancelled = false;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const finishIntro = () => {
      if (PLAY_ONCE_PER_SESSION) {
        sessionStorage.setItem(SESSION_KEY, '1');
      }
      document.body.style.overflow = prevOverflow;
      setVisible(false);
    };

    // 9-second safety fallback in case any animation stalls
    const fallbackTimer = setTimeout(() => {
      if (!effectCancelled) {
        finishIntro();
      }
    }, 9000);

    if (prefersReducedMotion) {
      const runReduced = async () => {
        if (!scope.current) return;
        await animate(scope.current, { opacity: 0 }, { duration: 0.45, delay: 0.15 });
        if (!effectCancelled && !skippedRef.current) {
          finishIntro();
        }
      };
      runReduced();
      return () => {
        effectCancelled = true;
        clearTimeout(fallbackTimer);
        document.body.style.overflow = prevOverflow;
      };
    }

    const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

    const runTimeline = async () => {
      // 0.0s -> 1.5s: Badges drop into tight triangle + "LIVORA FURNITURE" fades in
      animate(
        '.intro-subtitle',
        { opacity: 1, y: 0 },
        { duration: 0.4, delay: 0.3, ease: 'easeOut' }
      );

      const dropPromises = BADGES.map((_, idx) => {
        const pos = TRIANGLE_POSITIONS[idx];
        return animate(
          `.intro-badge-${idx}`,
          {
            x: pos.x - HALF_BADGE,
            y: pos.y - HALF_BADGE,
            opacity: 1,
            scale: 1,
          },
          {
            duration: 0.34,
            delay: idx * 0.04,
            ease: [0.22, 1, 0.36, 1],
          }
        );
      });

      await Promise.all(dropPromises);
      if (effectCancelled || skippedRef.current) return;

      // 1.5s -> 2.0s: Cream ball shoots up from bottom and hits triangle apex
      const apexHitY = TRIANGLE_POSITIONS[0].y + HALF_BADGE - HALF_BALL;
      await animate(
        '.intro-ball',
        { x: -HALF_BALL, y: [300, apexHitY], opacity: [0, 1, 1] },
        { duration: 0.32, ease: [0.22, 1, 0.36, 1] }
      );
      if (effectCancelled || skippedRef.current) return;

      // Impact flash & fade out tagline
      animate('.intro-ball', { opacity: 0, scale: 1.45 }, { duration: 0.18 });
      animate('.intro-subtitle', { opacity: 0, y: 10 }, { duration: 0.25 });

      // 2.0s -> 3.5s: Badges burst outward with spring into large circle
      const burstPromises = BADGES.map((_, idx) => {
        const pos = CIRCLE_POSITIONS[idx];
        return animate(
          `.intro-badge-${idx}`,
          {
            x: pos.x - HALF_BADGE,
            y: pos.y - HALF_BADGE,
            scale: 1,
          },
          {
            type: 'spring',
            stiffness: 115,
            damping: 13,
            mass: 0.9,
            delay: (idx % 5) * 0.03,
          }
        );
      });

      // 3.0s -> 5.0s: Big "LIVORA" logo fades & scales in while ring rotates slowly
      const logoPromise = animate(
        '.intro-center-logo',
        { opacity: 1, scale: 1 },
        { duration: 0.6, delay: 0.5, ease: [0.22, 1, 0.36, 1] }
      );

      const rotatePromise = animate(
        '.intro-ring',
        { rotate: 38 },
        { duration: 1.75, delay: 0.45, ease: 'easeInOut' }
      );

      await Promise.all([...burstPromises, logoPromise, rotatePromise]);
      if (effectCancelled || skippedRef.current) return;

      // Hold
      await sleep(180);
      if (effectCancelled || skippedRef.current) return;

      // Fade center elements & slide curtains open
      animate('.intro-stage', { opacity: 0, scale: 0.96 }, { duration: 0.25 });
      animate('.intro-seam', { opacity: 0 }, { duration: 0.2 });

      await Promise.all([
        animate(
          '.intro-curtain-left',
          { x: '-100%' },
          { duration: 0.72, ease: [0.76, 0, 0.24, 1] }
        ),
        animate(
          '.intro-curtain-right',
          { x: '100%' },
          { duration: 0.72, ease: [0.76, 0, 0.24, 1] }
        ),
      ]);

      if (!effectCancelled && !skippedRef.current) {
        finishIntro();
      }
    };

    runTimeline();

    return () => {
      effectCancelled = true;
      clearTimeout(fallbackTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, [visible, animate, prefersReducedMotion, scope]);

  const handleSkip = async () => {
    if (skippedRef.current) return;
    skippedRef.current = true;
    if (PLAY_ONCE_PER_SESSION && typeof window !== 'undefined') {
      sessionStorage.setItem(SESSION_KEY, '1');
    }
    if (!scope.current) {
      document.body.style.overflow = '';
      setVisible(false);
      return;
    }
    animate('.intro-stage', { opacity: 0 }, { duration: 0.2 });
    animate('.intro-seam', { opacity: 0 }, { duration: 0.2 });
    await Promise.all([
      animate(
        '.intro-curtain-left',
        { x: '-100%' },
        { duration: 0.5, ease: [0.76, 0, 0.24, 1] }
      ),
      animate(
        '.intro-curtain-right',
        { x: '100%' },
        { duration: 0.5, ease: [0.76, 0, 0.24, 1] }
      ),
    ]);
    document.body.style.overflow = '';
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      ref={scope}
      data-livora-intro
      role="dialog"
      aria-label="Welcome to Livora"
      className="fixed inset-0 z-[200] overflow-hidden select-none"
    >
      {/* Left Navy Curtain Half */}
      <div
        style={curtainFoldsStyle}
        className="intro-curtain-left absolute inset-y-0 left-0 w-1/2 shadow-[14px_0_36px_rgba(0,0,0,0.55)]"
      />

      {/* Right Navy Curtain Half */}
      <div
        style={curtainFoldsStyle}
        className="intro-curtain-right absolute inset-y-0 right-0 w-1/2 shadow-[-14px_0_36px_rgba(0,0,0,0.55)]"
      />

      {/* Thin Gold Center Line (static centered via left-1/2 + margin-left, no transform) */}
      <div
        style={{ marginLeft: '-0.75px' }}
        className="intro-seam pointer-events-none absolute left-1/2 top-0 bottom-0 w-[1.5px] bg-gradient-to-b from-transparent via-[#D4AF37] to-transparent opacity-80"
      />

      {/* Skip Button */}
      <button
        type="button"
        onClick={handleSkip}
        className="absolute right-5 top-5 z-30 rounded-[2px] border border-[#E8D8BC]/40 bg-[#0A2947]/85 px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[1.2px] text-[#F5ECDC] hover:border-[#D4AF37] hover:text-white transition-colors duration-150 cursor-pointer"
      >
        Skip
      </button>

      {/* Single Exact-Center Anchor (0x0 at 50% / 50%) */}
      <div className="intro-stage pointer-events-none absolute left-1/2 top-1/2 z-20 h-0 w-0">
        <div className="h-0 w-0 scale-[0.68] sm:scale-90 md:scale-100">
          {/* Rotating Ring of 15 Furniture Badges centered at (0, 0) */}
          <div className="intro-ring absolute left-0 top-0 h-0 w-0">
            {BADGES.map((badge, idx) => (
              <motion.div
                key={badge.id}
                initial={{
                  x: TRIANGLE_POSITIONS[idx].x - HALF_BADGE,
                  y: -300,
                  opacity: 0,
                  scale: 0.75,
                }}
                style={{ backgroundColor: badge.bg }}
                className={`intro-badge-${idx} absolute left-0 top-0 flex h-12 w-12 items-center justify-center rounded-full shadow-[0_4px_14px_rgba(0,0,0,0.28)] ring-1 ring-white/20`}
              >
                <FurnitureIcon type={badge.type} color={badge.fg} />
              </motion.div>
            ))}
          </div>

          {/* Cream Ball Shooting Up From Bottom */}
          <motion.div
            initial={{ x: -HALF_BALL, y: 300, opacity: 0, scale: 1 }}
            className="intro-ball absolute left-0 top-0 h-6 w-6 rounded-full bg-[#F5ECDC] shadow-[0_0_20px_rgba(245,236,220,0.75)]"
          />

          {/* "LIVORA FURNITURE" Tagline Below Triangle (+40px clear gap) */}
          <div className="absolute left-0 top-[146px] -ml-[160px] flex w-[320px] justify-center">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              className="intro-subtitle whitespace-nowrap text-center text-[11px] font-bold uppercase tracking-[0.38em] text-[#E8D8BC]"
            >
              LIVORA FURNITURE
            </motion.p>
          </div>

          {/* Big Center LIVORA Logo centered at (0, 0) */}
          <div className="absolute left-0 top-0 -ml-[140px] -mt-[70px] flex h-[140px] w-[280px] items-center justify-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.72 }}
              className="intro-center-logo flex flex-col items-center justify-center text-center"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 48 48"
                fill="none"
                aria-hidden="true"
                className="h-12 w-12 mb-2"
              >
                <path
                  d="M14.5 34L12 41.5M33.5 34L36 41.5"
                  stroke="#F5ECDC"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <path
                  d="M11 22V15C11 10.582 14.582 7 19 7H29C33.418 7 37 10.582 37 15V22H11Z"
                  fill="#F5ECDC"
                />
                <path
                  d="M15.5 21V15.5C15.5 13.015 17.515 11 20 11H28C30.485 11 32.5 13.015 32.5 15.5V21H15.5Z"
                  fill="#D4AF37"
                />
                <path
                  d="M6.5 21.5C6.5 19.843 7.843 18.5 9.5 18.5C11.157 18.5 12.5 19.843 12.5 21.5V29.2H35.5V21.5C35.5 19.843 36.843 18.5 38.5 18.5C40.157 18.5 41.5 19.843 41.5 21.5V31.5C41.5 33.433 39.933 35 38 35H10C8.067 35 6.5 33.433 6.5 31.5V21.5Z"
                  fill="#F5ECDC"
                />
                <rect x="14" y="23.2" width="20" height="4.8" rx="2.2" fill="#D4AF37" />
              </svg>
              <span className="font-serif text-[44px] font-bold tracking-[0.14em] leading-none text-[#F5ECDC]">
                LIVORA
              </span>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
