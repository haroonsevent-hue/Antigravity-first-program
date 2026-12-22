'use client';

/**
 * EnvelopeOpener
 * ──────────────
 * Full-screen 3D interactive envelope with event-aware wax seal,
 * embossed florals / celebratory crest, mouse/gyroscope 3D tilt,
 * rising inner card, and golden light-burst opening animation.
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { getEventConfig } from './theme';
import { getEventTitle } from './utils';

  function SideVineEmbossed({ flip = false, isDark = false }) {
    const fill = isDark ? 'rgba(255,255,255,0.06)' : '#F4F1EA';
    const stroke = isDark ? 'rgba(212,175,55,0.22)' : '#E5DFD3';
    const stem = isDark ? 'rgba(212,175,55,0.28)' : '#ECE7DC';

    return (
      <svg
        viewBox="0 0 120 420"
        xmlns="http://www.w3.org/2000/svg"
        className="inv-emboss-svg"
        style={{
          position: 'absolute',
          top: '20%',
          [flip ? 'right' : 'left']: '2%',
          width: '28%',
          height: '62%',
          pointerEvents: 'none',
          transform: flip ? 'scaleX(-1)' : undefined,
        }}
      >
          <g fill={fill} stroke={stroke} strokeWidth="0.7">
            <path d="M28,400 Q46,320 34,250 Q22,180 42,110 Q52,70 36,24" fill="none" stroke={stem} strokeWidth="2.2" strokeLinecap="round" />
            <path d="M34,250 Q64,225 78,195" fill="none" stroke={stem} strokeWidth="1.4" strokeLinecap="round" />
            <path d="M36,320 Q68,300 84,276" fill="none" stroke={stem} strokeWidth="1.4" strokeLinecap="round" />
            <path d="M38,145 Q66,125 76,98" fill="none" stroke={stem} strokeWidth="1.3" strokeLinecap="round" />
            {[
              [26, 365, -25, 1],
              [46, 338, 30, 0.9],
              [24, 295, -35, 1],
              [66, 296, 40, 0.85],
              [22, 240, -30, 0.95],
              [64, 218, 35, 0.9],
              [26, 175, -28, 0.85],
              [60, 126, 35, 0.85],
              [32, 92, -32, 0.8],
              [44, 55, 25, 0.75],
            ].map(([x, y, rot, s], idx) => (
          <path key={idx} d="M0,0 C7,-10 14,-22 4,-34 C-6,-22 -7,-10 0,0 Z" transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} />
            ))}
          </g>
      </svg>
    );
  }

    function CentralBouquetEmbossed({ compact = false, isDark = false }) {
      const fill = isDark ? 'rgba(255,255,255,0.06)' : '#F4F1EA';
      const stroke = isDark ? 'rgba(212,175,55,0.22)' : '#E4DED2';
      const centerFill = isDark ? 'rgba(212,175,55,0.35)' : '#EAE4D8';

      return (
            <svg viewBox="0 0 320 220" xmlns="http://www.w3.org/2000/svg" className="inv-emboss-svg" style={{ width: '100%', height: '100%', pointerEvents: 'none' }}>
              <g fill={fill} stroke={stroke} strokeWidth="0.8">
                {[
                  [160, 120, -68, 1.15],
                  [160, 120, -42, 1.25],
                  [160, 120, -18, 1.15],
                  [160, 120, 18, 1.15],
                  [160, 120, 42, 1.25],
                  [160, 120, 68, 1.15],
                ].map(([x, y, rot, s], idx) => (
          <path key={`leaf-${idx}`} d="M0,0 C12,-24 18,-56 0,-84 C-18,-56 -12,-24 0,0 Z" transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} />
                ))}

                {!compact &&
                  [
                    [95, 145, 0.72],
                    [225, 145, 0.72],
                  ].map(([cx, cy, s], idx) => (
                    <g key={`side-rose-${idx}`} transform={`translate(${cx},${cy}) scale(${s})`}>
                      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
                <ellipse key={a} cx="0" cy="-16" rx="11" ry="15" transform={`rotate(${a})`} />
                      ))}
                      <circle cx="0" cy="0" r="7" fill={centerFill} />
                    </g>
                  ))}

                <g transform="translate(160, 132)">
          {
                      [0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
                        <ellipse key={`outer-${a}`} cx="0" cy="-22" rx="13" ry="18" transform={`rotate(${a})`} />
                      ))
                    }
          {
                      [0, 60, 120, 180, 240, 300].map((a) => (
            <ellipse key={`inner-${a}`} cx="0" cy="-10" rx="8" ry="10" transform={`rotate(${a})`} />
                      ))
                    }
                    < circle cx = "0" cy = "0" r = "8" fill = { centerFill } />
        </g>
              </g>
            </svg>
            );
}

              function EventWaxSeal({ isBirthday, isDark }) {
                const outer1 = isDark ? '#F0D57A' : '#FFFFFF';
                const outer2 = isDark ? '#C59B27' : '#F3F0E9';
                const outer3 = isDark ? '#8B6914' : '#DDD7CB';
                const stroke = isDark ? '#7A5B10' : '#D8D1C4';
                const iconStroke = isDark ? '#422F05' : '#9D9280';

                return (
                  <svg viewBox="0 0 120 120" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                      <radialGradient id="inv-wax-grad" cx="38%" cy="32%" r="68%">
                        <stop offset="0%" stopColor={outer1} />
                        <stop offset="55%" stopColor={outer2} />
                        <stop offset="100%" stopColor={outer3} />
                      </radialGradient>
                    </defs>

                    <path
                      d="M60,6 C72,5 84,9 94,16 C104,23 111,34 113,47 C116,60 113,73 107,85 C101,97 91,106 78,111 C65,115 51,115 39,110 C27,104 17,95 11,83 C6,71 5,56 8,43 C12,30 21,19 32,12 C42,6 51,7 60,6 Z"
                      fill="url(#inv-wax-grad)"
                      stroke={stroke}
                      strokeWidth="1.2"
                    />
                    <circle cx="60" cy="60" r="42" fill="none" stroke={iconStroke} strokeWidth="1.2" opacity="0.65" />
                    <circle cx="60" cy="60" r="37" fill="none" stroke={outer1} strokeWidth="0.9" opacity="0.55" />

                    {isBirthday ? (
                      /* Birthday starburst & crown crest */
                      <g transform="translate(60, 60)" stroke={iconStroke} strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M-16,10 L-19,-8 L-8,0 L0,-14 L8,0 L19,-8 L16,10 Z" fill={outer1} fillOpacity="0.35" />
                        <line x1="-16" y1="15" x2="16" y2="15" />
                        <circle cx="0" cy="-18" r="2" fill={iconStroke} />
                        <circle cx="-20" cy="-12" r="1.5" fill={iconStroke} />
                        <circle cx="20" cy="-12" r="1.5" fill={iconStroke} />
                      </g>
                    ) : (
                      /* Floral wreath & central flower */
                      <g transform="translate(60, 60)" stroke={iconStroke} strokeWidth="1" fill={outer1} fillOpacity="0.45">
                        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
                          <ellipse key={a} cx="0" cy="-12" rx="4.8" ry="8.5" transform={`rotate(${a})`} />
                        ))}
                        <circle cx="0" cy="0" r="4.5" fill={iconStroke} fillOpacity="0.5" />
                      </g>
                    )}
                  </svg>
                );
              }

export default function EnvelopeOpener({data, theme, onOpen}) {
  const prefersReduced = useReducedMotion();
  const [stage, setStage] = useState('idle'); // idle -> cracking -> opening -> done
            const [tilt, setTilt] = useState({x: 0, y: 0 });
            const [sparkles, setSparkles] = useState([]);
            const envelopeRef = useRef(null);

            const eventCfg = getEventConfig(data?.eventType);
            const isBirthday = data?.eventType === 'birthday';
            const isDark = Boolean(theme?.isDark);
            const titleText = getEventTitle(data);

  useEffect(() => {
    if (prefersReduced || stage !== 'idle') return;

    const handleMouse = (e) => {
      const cx = window.innerWidth / 2;
            const cy = window.innerHeight / 2;
            const x = ((e.clientY - cy) / cy) * -8;
            const y = ((e.clientX - cx) / cx) * 8;
            setTilt({x, y});
    };

            window.addEventListener('mousemove', handleMouse);

            let gyroHandler;
            try {
              gyroHandler = (e) => {
                if (e.gamma == null || e.beta == null) return;
                setTilt({
                  x: Math.max(-8, Math.min(8, e.beta * 0.28)),
                  y: Math.max(-8, Math.min(8, e.gamma * 0.28)),
                });
              };
            window.addEventListener('deviceorientation', gyroHandler);
    } catch {
              /* ignore */
            }

    return () => {
              window.removeEventListener('mousemove', handleMouse);
            if (gyroHandler) window.removeEventListener('deviceorientation', gyroHandler);
    };
  }, [prefersReduced, stage]);

  const generateSparkles = useCallback(() => {
    if (prefersReduced) return;
            const particles = [];
    for (let i = 0; i < 34; i++) {
              particles.push({
                id: i,
                x: 50 + (Math.random() - 0.5) * 46,
                y: 44 + (Math.random() - 0.5) * 28,
                size: 4 + Math.random() * 7,
                delay: Math.random() * 0.35,
                isPetal: i > 18,
                driftX: (Math.random() - 0.5) * 140,
                driftY: -90 - Math.random() * 170,
                rot: 180 + Math.random() * 240,
              });
    }
            setSparkles(particles);
  }, [prefersReduced]);

  const handleOpen = useCallback(() => {
    if (stage !== 'idle') return;

            setStage('cracking');

    setTimeout(() => {
              setStage('opening');
            generateSparkles();
    }, 320);

    setTimeout(() => {
              setStage('done');
      setTimeout(() => onOpen?.(), 200);
    }, prefersReduced ? 650 : 2000);
  }, [stage, onOpen, generateSparkles, prefersReduced]);

            if (stage === 'done') return null;

            return (
            <AnimatePresence>
              <motion.div
                className={`inv-envelope-screen ${isDark ? 'inv-env-dark' : ''}`}
                initial={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.55 }}
                onClick={handleOpen}
              >
                <motion.div
                  ref={envelopeRef}
                  className="inv-envelope"
                  style={{
                    transform:
                      stage === 'idle'
                        ? `perspective(1400px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`
                        : undefined,
                    transition: 'transform 0.16s ease-out',
                  }}
                  animate={
                    stage === 'opening'
                        ? { scale: 1.05, opacity: 0 }
                        : stage === 'cracking'
                            ? { scale: 1.015 }
                            : {}
          }
                  transition={{
                    duration: stage === 'opening' ? 1.35 : 0.3,
                    ease: 'easeInOut',
                    delay: stage === 'opening' ? 0.55 : 0,
                  }}
                >
                  {/* Rising inner card glimpse */}
                  <motion.div
                    className="inv-envelope-inner-card"
                    initial={{ y: 20, opacity: 0 }}
                    animate={
                      stage === 'opening'
                        ? { y: -85, opacity: 1 }
                        : stage === 'cracking'
                          ? { y: 0, opacity: 0.9 }
                          : { y: 20, opacity: 0 }
                    }
                    transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <span className="inv-env-inner-kicker">{eventCfg.label} Invitation</span>
                    <span className="inv-env-inner-title">{titleText}</span>
                  </motion.div>

                  {/* Envelope paper body */}
                  <div className="inv-envelope-body">
                    <div className="inv-envelope-paper-tex" />

                    <div className="inv-flap-left">
                      <SideVineEmbossed isDark={isDark} />
                    </div>
                    <div className="inv-flap-right">
                      <SideVineEmbossed flip isDark={isDark} />
                    </div>

                    <div className="inv-flap-bottom">
                      <div
                        style={{
                          position: 'absolute',
                          bottom: '4%',
                          left: '50%',
                          transform: 'translateX(-50%)',
                          width: '86%',
                          height: '44%',
                        }}
                      >
                        <CentralBouquetEmbossed isDark={isDark} />
                      </div>
                    </div>

                      <svg className="inv-envelope-creases" viewBox="0 0 100 100" preserveAspectRatio="none">
                        <line x1="0" y1="100" x2="50" y2="42" stroke={isDark ? 'rgba(212,175,55,0.22)' : 'rgba(140,128,110,0.18)'} strokeWidth="0.35" />
                        <line x1="100" y1="100" x2="50" y2="42" stroke={isDark ? 'rgba(212,175,55,0.22)' : 'rgba(140,128,110,0.18)'} strokeWidth="0.35" />
                      </svg>
                  </div>

                  {/* Light burst */}
                  <AnimatePresence>
                    {(stage === 'cracking' || stage === 'opening') && (
                        <motion.div className="inv-light-burst" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.45 }}>
                          <motion.div
                            className="inv-light-radial"
                            initial={{ scale: 0.08, opacity: 0 }}
                            animate={stage === 'opening' ? { scale: 1.25, opacity: 1 } : { scale: 0.28, opacity: 0.75 }}
                            transition={{ duration: 1.2, ease: 'easeOut' }}
                          />
                          {!prefersReduced &&
                            stage === 'opening' &&
                            [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((angle) => (
                              <motion.div
                                key={angle}
                                className="inv-flare-ray"
                                style={{ transform: `translate(-50%, 0) rotate(${angle}deg)` }}
                                initial={{ opacity: 0, scaleY: 0 }}
                                animate={{ opacity: [0, 0.9, 0], scaleY: [0, 1.15, 0.7] }}
                                transition={{ duration: 1.15, delay: 0.05, ease: 'easeOut' }}
                              />
                            ))}
                        </motion.div>
            )}
                      </AnimatePresence>

          {/* 3D Top Flap */}
                    <motion.div
                      className="inv-flap-top"
                      animate={stage === 'opening' || stage === 'done' ? { rotateX: -175, y: -12 } : { rotateX: 0, y: 0 }}
                      transition={{ duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
                      style={{ transformStyle: 'preserve-3d' }}
                    >
                      <div className="inv-flap-face inv-flap-front">
                        <div
                          style={{
                            position: 'absolute',
                            top: '-6%',
                            left: '50%',
                            transform: 'translateX(-50%) rotate(180deg)',
                            width: '74%',
                            height: '65%',
                          }}
                        >
                          <CentralBouquetEmbossed compact isDark={isDark} />
                        </div>
                      </div>
                      <div className="inv-flap-face inv-flap-back" />
                    </motion.div>

                    {/* Event title + Tap to Open hint */}
                    {stage === 'idle' && (
            <motion.div
              className="inv-tap-hint-wrap"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.7 }}
            >
              <span className="inv-tap-event-badge">{eventCfg.label}</span>
              <span className="inv-tap-hint">Tap Seal to Open</span>
            </motion.div>
          )}

                {/* Wax Seal */}
                <motion.div
                  className="inv-envelope-seal"
                  animate={
                    stage === 'cracking'
                        ? { scale: 1.1, y: -6 }
                        : stage === 'opening'
                            ? { scale: 0.85, y: -115, opacity: 0 }
                            : {}
            }
                  transition={{ duration: stage === 'opening' ? 0.85 : 0.32, ease: [0.16, 1, 0.3, 1] }}
                >
                  <div className="inv-seal-circle">
                    <EventWaxSeal isBirthday={isBirthday} isDark={isDark} />
                  </div>
                  {stage === 'idle' && <div className="inv-seal-shimmer" />}
                </motion.div>
              </motion.div>

              {/* Sparkles & petals / confetti */}
              <AnimatePresence>
                {sparkles.map((s) => (
                  <motion.div
                    key={s.id}
                    className={s.isPetal ? 'inv-petal' : 'inv-sparkle'}
                    style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.size, height: s.size }}
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{
                      opacity: [0, 1, 0],
                      scale: [0, 1.4, 0],
                      y: [0, s.driftY],
                      x: [0, s.driftX],
                      rotate: s.isPetal ? [0, s.rot] : 0,
                    }}
                    transition={{ duration: 1.45, delay: s.delay, ease: 'easeOut' }}
                  />
                ))}
              </AnimatePresence>
            </motion.div>
          </AnimatePresence>
          );
}
