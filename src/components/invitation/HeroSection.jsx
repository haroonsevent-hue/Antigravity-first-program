'use client';

/**
 * HeroSection
 * ───────────
 * Event-aware full-viewport hero with 3D scroll-linked parallax depth,
 * floating 3D-styled motion graphics, and distinct visual scenes for
 * Birthday, Nikkah, Wedding, Engagement, Reception, and Anniversary.
 */

import { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { getEventConfig } from './theme';

function FloralCluster({ style }) {
  return (
    <svg
      viewBox="0 0 180 180"
      xmlns="http://www.w3.org/2000/svg"
      style={{
        position: 'absolute',
        width: 'min(170px, 42vw)',
        height: 'min(170px, 42vw)',
        pointerEvents: 'none',
        zIndex: 5,
        ...style,
      }}
    >
      <g>
        {[
          [42, 42, -35, 1.1],
          [55, 28, -10, 1],
          [26, 62, -65, 1],
          [82, 34, 15, 0.95],
          [34, 92, -85, 0.9],
        ].map(([x, y, rot, s], idx) => (
          <path
            key={`leaf-${idx}`}
            d="M0,0 C8,-14 14,-30 0,-46 C-14,-30 -8,-14 0,0 Z"
            fill="var(--inv-gold-light)"
            fillOpacity="0.45"
            stroke="var(--inv-gold-dark)"
            strokeWidth="0.6"
            transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}
          />
        ))}
        <g transform="translate(46, 46)">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <ellipse
              key={a}
              cx="0"
              cy="-14"
              rx="11"
              ry="13"
              fill="var(--inv-card-bg)"
              stroke="var(--inv-gold)"
              strokeWidth="0.7"
              transform={`rotate(${a})`}
            />
          ))}
          <circle cx="0" cy="0" r="5" fill="var(--inv-gold)" />
        </g>
        <g transform="translate(94, 34) scale(0.7)">
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <ellipse
              key={a}
              cx="0"
              cy="-12"
              rx="9"
              ry="11"
              fill="var(--inv-card-bg)"
              stroke="var(--inv-gold)"
              strokeWidth="0.7"
              transform={`rotate(${a})`}
            />
          ))}
          <circle cx="0" cy="0" r="4.5" fill="var(--inv-gold)" />
        </g>
      </g>
    </svg>
  );
}

function HangingLantern({ x, y, height = 74 }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <line x1="0" y1="0" x2="0" y2={height} stroke="var(--inv-gold-dark)" strokeWidth="1" opacity="0.7" />
      <g transform={`translate(0, ${height})`}>
        <path d="M-8,6 L0,0 L8,6 Z" fill="var(--inv-gold)" stroke="var(--inv-gold-dark)" strokeWidth="0.8" />
        <rect x="-9" y="6" width="18" height="24" rx="2" fill="rgba(255, 242, 196, 0.85)" stroke="var(--inv-gold-dark)" strokeWidth="1.1" />
        <ellipse cx="0" cy="18" rx="4" ry="7" fill="#FFE89E" opacity="0.9" />
        <path d="M-7,30 L7,30 L0,38 Z" fill="var(--inv-gold)" stroke="var(--inv-gold-dark)" strokeWidth="0.8" />
      </g>
    </g>
  );
}

function FloatingBalloons() {
  const balloons = [
    { cx: 68, cy: 130, rx: 24, ry: 30, color: '#FFB142', delay: 0 },
    { cx: 108, cy: 105, rx: 20, ry: 25, color: '#FF6B9D', delay: 0.4 },
    { cx: 332, cy: 132, rx: 24, ry: 30, color: '#70A1FF', delay: 0.2 },
    { cx: 292, cy: 104, rx: 20, ry: 25, color: '#FFB142', delay: 0.6 },
  ];

  return (
    <g>
      {balloons.map((b, idx) => (
        <motion.g
          key={idx}
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 3.4 + idx * 0.4, repeat: Infinity, ease: 'easeInOut', delay: b.delay }}
        >
          <path d={`M${b.cx},${b.cy + b.ry} Q${b.cx - 6},${b.cy + b.ry + 35} ${b.cx + 4},${b.cy + b.ry + 68}`} stroke="var(--inv-gold)" strokeWidth="1" fill="none" opacity="0.65" />
          <ellipse cx={b.cx} cy={b.cy} rx={b.rx} ry={b.ry} fill={b.color} fillOpacity="0.86" stroke="rgba(255,255,255,0.45)" strokeWidth="1.2" />
          <ellipse cx={b.cx - b.rx * 0.3} cy={b.cy - b.ry * 0.3} rx={b.rx * 0.22} ry={b.ry * 0.28} fill="#FFFFFF" opacity="0.45" />
        </motion.g>
      ))}
    </g>
  );
}

export default function HeroSection({ data }) {
  const reduced = useReducedMotion();
  const sectionRef = useRef(null);
  const eventCfg = getEventConfig(data?.eventType);
  const isBirthday = data?.eventType === 'birthday';
  const isNikkah = data?.eventType === 'nikkah';
  const isEngagement = data?.eventType === 'engagement';

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const archY = useTransform(scrollYProgress, [0, 1], [0, 60]);
  const archScale = useTransform(scrollYProgress, [0, 1], [1, 0.94]);
  const archRotateX = useTransform(scrollYProgress, [0, 1], [0, 10]);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, -30]);
  const photoY = useTransform(scrollYProgress, [0, 1], [0, 35]);

  const anim = (delay = 0) =>
    reduced
      ? {}
      : {
        initial: { opacity: 0, y: 24 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.75, delay, ease: [0.16, 1, 0.3, 1] },
      };

  const subtitle =
    data?.milestone?.trim() && (isBirthday || data?.eventType === 'anniversary')
      ? `${data.milestone.trim()} ${eventCfg.heroSubtitle}`
      : eventCfg.heroSubtitle;

  return (
    <section ref={sectionRef} className="inv-hero" style={{ perspective: 1200 }}>
        {/* Corner decor for every event type */ }
      {isBirthday ? (
        <div aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 5 }}>
          {[
            { top: '8%', left: '7%', size: 22, delay: 0 },
            { top: '12%', right: '8%', size: 26, delay: 0.4 },
            { bottom: '14%', left: '9%', size: 20, delay: 0.8 },
            { bottom: '10%', right: '7%', size: 24, delay: 1.2 },
            { top: '42%', left: '4%', size: 16, delay: 0.6 },
            { top: '46%', right: '4%', size: 18, delay: 1.0 },
          ].map((st, idx) => (
            <motion.svg
              key={idx}
              viewBox="0 0 24 24"
              style={{
                position: 'absolute',
                top: st.top,
                left: st.left,
                right: st.right,
                bottom: st.bottom,
                width: st.size,
                height: st.size,
                filter: 'drop-shadow(0 0 8px var(--inv-gold-glow))',
              }}
              animate={reduced ? undefined : { scale: [0.75, 1.25, 0.75], opacity: [0.4, 1, 0.4], rotate: [0, 20, 0] }}
              transition={{ duration: 2.4, repeat: Infinity, delay: st.delay, ease: 'easeInOut' }}
            >
              <path d="M12,0 L14.8,9.2 L24,12 L14.8,14.8 L12,24 L9.2,14.8 L0,12 L9.2,9.2 Z" fill="var(--inv-gold-light)" />
            </motion.svg>
          ))}
        </div>
      ) : (
        <>
          <FloralCluster style={{ top: -8, left: -8 }} />
          <FloralCluster style={{ top: -8, right: -8, transform: 'scaleX(-1)' }} />
          <FloralCluster style={{ bottom: -10, left: -10, transform: 'scaleY(-1)' }} />
          <FloralCluster style={{ bottom: -10, right: -10, transform: 'scale(-1, -1)' }} />
          {!reduced && (
            <div aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 6 }}>
              {[
                { top: '16%', left: '12%', size: 18, delay: 0.2 },
                { top: '20%', right: '12%', size: 20, delay: 0.9 },
                { top: '55%', left: '6%', size: 14, delay: 0.5 },
                { top: '58%', right: '6%', size: 16, delay: 1.3 },
              ].map((st, idx) => (
                <motion.svg
                  key={idx}
                  viewBox="0 0 24 24"
                  style={{
                    position: 'absolute',
                    top: st.top,
                    left: st.left,
                    right: st.right,
                    width: st.size,
                    height: st.size,
                    filter: 'drop-shadow(0 0 6px var(--inv-gold-glow))',
                  }}
                  animate={{ scale: [0.7, 1.25, 0.7], opacity: [0.35, 0.95, 0.35] }}
                  transition={{ duration: 2.6, repeat: Infinity, delay: st.delay, ease: 'easeInOut' }}
                >
                  <path d="M12,0 L14.8,9.2 L24,12 L14.8,14.8 L12,24 L9.2,14.8 L0,12 L9.2,9.2 Z" fill="var(--inv-gold-light)" />
                </motion.svg>
              ))}
            </div>
          )}
        </>
      )}

      {/* 3D Scroll-Driven Arch / Spotlight Container */}
      <motion.div
        className="inv-hero-arch-wrap"
        style={
          reduced
            ? undefined
            : {
              y: archY,
              scale: archScale,
              rotateX: archRotateX,
              transformStyle: 'preserve-3d',
            }
        }
      >
        {/* Background SVG Frame tailored by event type */}
        <svg
          viewBox="0 0 400 640"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            zIndex: 1,
          }}
        >
          <defs>
            <linearGradient id="inv-arch-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--inv-gold)" stopOpacity="0.16" />
              <stop offset="50%" stopColor="var(--inv-bg-alt)" stopOpacity="0.88" />
              <stop offset="100%" stopColor="var(--inv-bg)" stopOpacity="0.96" />
            </linearGradient>
          </defs>

          {isBirthday ? (
            <>
              {/* Modern rounded celebration arch */}
              <path
                d="M28,640 L28,210 C28,90 105,22 200,22 C295,22 372,90 372,210 L372,640 Z"
                fill="url(#inv-arch-bg)"
                stroke="var(--inv-gold)"
                strokeWidth="1.8"
                opacity="0.9"
              />
              <path
                d="M42,640 L42,215 C42,104 112,38 200,38 C288,38 358,104 358,215 L358,640"
                fill="none"
                stroke="var(--inv-gold)"
                strokeWidth="0.9"
                strokeDasharray="5 5"
                opacity="0.6"
              />
              <FloatingBalloons />
              {/* Twinkling party stars */}
              {[
                [150, 72],
                [250, 72],
                [200, 48],
                [84, 240],
                [316, 240],
              ].map(([cx, cy], idx) => (
                <circle key={idx} cx={cx} cy={cy} r="3" fill="var(--inv-gold-light)" opacity="0.85" />
              ))}
            </>
          ) : (
            <>
              {/* Scalloped / Regal Arch */}
              <path
                d="M28,640 L28,220 C28,175 44,148 64,134 C56,112 72,88 98,84 C104,58 134,46 158,56 C172,32 188,20 200,12 C212,20 228,32 242,56 C266,46 296,58 302,84 C328,88 344,112 336,134 C356,148 372,175 372,220 L372,640 Z"
                fill="url(#inv-arch-bg)"
                stroke="var(--inv-gold)"
                strokeWidth="1.6"
                opacity="0.88"
              />
              <path
                d="M42,640 L42,224 C42,184 56,160 74,148 C68,126 82,104 106,100 C112,76 138,66 162,74 C174,50 188,38 200,30 C212,38 226,50 238,74 C262,66 288,76 294,100 C318,104 332,126 326,148 C344,160 358,184 358,224 L358,640"
                fill="none"
                stroke="var(--inv-gold)"
                strokeWidth="0.9"
                opacity="0.55"
              />

              {isNikkah && (
                <>
                  <HangingLantern x={62} y={142} height={58} />
                  <HangingLantern x={338} y={142} height={58} />
                  <HangingLantern x={94} y={102} height={44} />
                  <HangingLantern x={306} y={102} height={44} />
                  <g opacity="0.14" fill="var(--inv-gold-dark)">
                    <path d="M150,490 Q150,430 200,410 Q250,430 250,490 Z" />
                    <rect x="198" y="395" width="4" height="16" />
                    <path d="M105,500 Q105,465 130,455 Q155,465 155,500 Z" />
                    <path d="M245,500 Q245,465 270,455 Q295,465 295,500 Z" />
                    <rect x="70" y="490" width="260" height="80" />
                  </g>
                </>
              )}

              {isEngagement && (
                <g opacity="0.28" stroke="var(--inv-gold)" strokeWidth="2.2" fill="none">
                  <circle cx="182" cy="86" r="20" />
                  <circle cx="218" cy="86" r="20" />
                </g>
              )}
            </>
          )}
        </svg>

        {/* Text inside the arch */}
        <motion.div className="inv-hero-content" style={reduced ? undefined : { y: contentY }}>
          <motion.p className="inv-hero-welcome" {...anim(0.08)}>
            {eventCfg.heroKicker}
          </motion.p>

          <motion.p className="inv-hero-event-script" {...anim(0.16)}>
            {subtitle}
          </motion.p>

          <motion.p className="inv-hero-of" {...anim(0.22)}>
            {eventCfg.isCouple ? 'of' : 'for'}
          </motion.p>

          {eventCfg.isCouple ? (
            <motion.h1 className="inv-hero-names" {...anim(0.3)}>
              <span style={{ display: 'block' }}>{data?.groomName || 'Partner 1'}</span>
              <span style={{ display: 'block', paddingLeft: '0.35em' }}>
                <span className="inv-hero-ampersand">&amp;</span>
                {data?.brideName || 'Partner 2'}
              </span>
            </motion.h1>
          ) : (
            <motion.h1 className="inv-hero-names inv-hero-name-single" {...anim(0.3)}>
              <span>{data?.groomName || 'Birthday Star'}</span>
            </motion.h1>
          )}
        </motion.div>

        {/* Photo OR Event-specific Illustration */}
        <motion.div
          className="inv-hero-photo-wrap"
          style={reduced ? undefined : { y: photoY }}
          {...anim(0.4)}
        >
          {data?.photoUrl ? (
            <div className="inv-hero-photo-frame">
              <img
                src={data.photoUrl}
                alt={data.groomName}
                className="inv-hero-photo"
                loading="lazy"
              />
            </div>
          ) : isBirthday ? (
            /* Animated Birthday Cake Illustration */
            <svg viewBox="0 0 220 220" width="190" height="190" fill="none" xmlns="http://www.w3.org/2000/svg">
              <ellipse cx="110" cy="186" rx="72" ry="12" fill="var(--inv-gold)" fillOpacity="0.25" stroke="var(--inv-gold)" strokeWidth="1.5" />
              <rect x="52" y="138" width="116" height="44" rx="8" fill="var(--inv-card-bg)" stroke="var(--inv-gold)" strokeWidth="1.8" />
              <rect x="68" y="98" width="84" height="40" rx="8" fill="var(--inv-bg-alt)" stroke="var(--inv-gold)" strokeWidth="1.6" />
              <path d="M68,114 Q82,126 96,114 Q110,126 124,114 Q138,126 152,114" stroke="var(--inv-gold-light)" strokeWidth="2.4" fill="none" />
              {/* Candles */}
              {[86, 110, 134].map((x, idx) => (
                <g key={x}>
                  <rect x={x - 3} y={idx === 1 ? 68 : 74} width="6" height={idx === 1 ? 30 : 24} rx="2" fill="var(--inv-gold)" />
                  <motion.ellipse
                    cx={x}
                    cy={idx === 1 ? 61 : 67}
                    rx="4"
                    ry="7"
                    fill="#FFB142"
                    animate={reduced ? undefined : { scaleY: [1, 1.25, 0.95, 1], opacity: [0.9, 1, 0.85, 0.9] }}
                    transition={{ duration: 0.9 + idx * 0.2, repeat: Infinity }}
                  />
                </g>
              ))}
            </svg>
          ) : (
            /* Couple Silhouette */
            <svg viewBox="0 0 220 240" width="200" height="220" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.78 }}>
              <g fill="var(--inv-text-light)">
                <circle cx="84" cy="48" r="14" />
                <path d="M62,72 Q84,62 106,72 L110,168 L92,168 L90,218 L76,218 L74,168 L58,168 Z" />
              </g>
              <g fill="var(--inv-gold)">
                <circle cx="134" cy="54" r="12.5" fill="var(--inv-text-light)" />
                <path d="M120,68 Q134,64 148,68 L178,218 L108,218 Z" opacity="0.7" />
              </g>
            </svg>
          )}
        </motion.div>

        {/* Scroll down hint */}
        <motion.div className="inv-scroll-hint" {...anim(0.55)}>
          <span>Scroll to explore</span>
          <div className="inv-scroll-arrow" />
        </motion.div>
      </motion.div>
    </section>
  );
}
