'use client';

/**
 * InviteCard
 * ──────────
 * 3D scroll-driven & pointer-tilting invitation card that adapts
 * completely to the selected event type (Wedding, Nikkah, Birthday, etc.).
 */

import { useRef, useState } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { getEventConfig } from './theme';

function SmallFloralDivider() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, margin: '8px 0 4px' }}>
      <span style={{ width: 32, height: 1, background: 'linear-gradient(to right, transparent, var(--inv-gold))' }} />
      <svg width="16" height="12" viewBox="0 0 16 12" fill="none">
        <path d="M8,1 C9.5,3.5 9.5,8.5 8,11 C6.5,8.5 6.5,3.5 8,1 Z" fill="var(--inv-gold)" opacity="0.85" />
        <path d="M2,6 C4.5,4.5 6.5,4.5 8,6 C6.5,7.5 4.5,7.5 2,6 Z" fill="var(--inv-gold)" opacity="0.55" />
        <path d="M14,6 C11.5,4.5 9.5,4.5 8,6 C9.5,7.5 11.5,7.5 14,6 Z" fill="var(--inv-gold)" opacity="0.55" />
      </svg>
      <span style={{ width: 32, height: 1, background: 'linear-gradient(to left, transparent, var(--inv-gold))' }} />
    </div>
  );
}

export default function InviteCard({ data }) {
  const reduced = useReducedMotion();
  const sectionRef = useRef(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0, glareX: 50, glareY: 50 });

  const eventCfg = getEventConfig(data?.eventType);
  const isNikkah = data?.eventType === 'nikkah';
  const isBirthday = data?.eventType === 'birthday';

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'center center'],
  });

  const scrollRotateX = useTransform(scrollYProgress, [0, 1], [16, 0]);
  const scrollScale = useTransform(scrollYProgress, [0, 1], [0.92, 1]);
  const scrollOpacity = useTransform(scrollYProgress, [0, 0.4, 1], [0.2, 0.85, 1]);

  const handleMouseMove = (e) => {
    if (reduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      x: (py - 0.5) * -9,
      y: (px - 0.5) * 9,
      glareX: px * 100,
      glareY: py * 100,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0, glareX: 50, glareY: 50 });
  };

  return (
    <section ref={sectionRef} className="inv-card-section" style={{ perspective: 1200 }}>
      <motion.div
        className="inv-card"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={
          reduced
              ? { background: 'transparent', boxShadow: 'none', border: 'none' }
              : {
                background: 'transparent',
                boxShadow: 'none',
                border: 'none',
                rotateX: scrollRotateX,
                scale: scrollScale,
                opacity: scrollOpacity,
                transform: `perspective(1200px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
                transition: 'transform 0.18s ease-out',
                transformStyle: 'preserve-3d',
              }
        }
      >

        {/* Decorative SVG frame */}
        <svg
          viewBox="0 0 400 560"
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
          {isBirthday ? (
            <>
              <rect x="16" y="16" width="368" height="528" rx="18" fill="none" stroke="var(--inv-gold)" strokeWidth="1.5" opacity="0.7" />
              <rect x="26" y="26" width="348" height="508" rx="12" fill="none" stroke="var(--inv-gold)" strokeWidth="0.8" strokeDasharray="6 4" opacity="0.45" />
            </>
          ) : (
            <>
              <path
                d="M24,552 L24,185 C24,148 40,124 60,112 C54,92 68,72 94,68 C100,44 130,34 156,42 C170,22 186,12 200,5 C214,12 230,22 244,42 C270,34 300,44 306,68 C332,72 346,92 340,112 C360,124 376,148 376,185 L376,552"
                fill="none"
                stroke="var(--inv-gold)"
                strokeWidth="1.4"
                opacity="0.7"
              />
              <path
                d="M36,552 L36,190 C36,156 50,134 68,124 C62,104 76,86 100,82 C106,60 134,50 158,58 C170,38 186,28 200,22 C214,28 230,38 242,58 C266,50 294,60 300,82 C324,86 338,104 332,124 C350,134 364,156 364,190 L364,552"
                fill="none"
                stroke="var(--inv-gold)"
                strokeWidth="0.8"
                opacity="0.45"
              />
            </>
          )}
        </svg>

        <div style={{ position: 'relative', zIndex: 2 }}>
          {isNikkah ? (
            <p className="inv-card-bismillah">بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</p>
          ) : (
            <div style={{ marginBottom: 14 }}>
              <SmallFloralDivider />
            </div>
          )}

          <p className="inv-card-heading">{eventCfg.heading}</p>

          {eventCfg.isCouple ? (
            <>
              <h2 className="inv-card-name-script">{data?.groomName || 'Partner 1'}</h2>
              {data?.groomParents && (
                <>
                  <SmallFloralDivider />
                  <p className="inv-card-parents-label">Son of</p>
                  <p className="inv-card-parents-names">{data.groomParents}</p>
                </>
              )}

              <p className="inv-card-with">With</p>

              <h2 className="inv-card-name-script">{data?.brideName || 'Partner 2'}</h2>
              {data?.brideParents && (
                <>
                  <SmallFloralDivider />
                  <p className="inv-card-parents-label">Daughter of</p>
                  <p className="inv-card-parents-names">{data.brideParents}</p>
                </>
              )}

              {data?.milestone?.trim() && (
                <div className="inv-card-milestone-badge">{data.milestone.trim()}</div>
              )}
            </>
          ) : (
            <>
              <h2 className="inv-card-name-script inv-card-name-single">
                {data?.groomName || 'Birthday Star'}
              </h2>

              {data?.milestone?.trim() && (
                <div className="inv-card-milestone-badge">
                  ✦ {data.milestone.trim()} Celebration ✦
                </div>
              )}

              {data?.groomParents && (
                <>
                  <SmallFloralDivider />
                  <p className="inv-card-parents-label">Hosted with love by</p>
                  <p className="inv-card-parents-names">{data.groomParents}</p>
                </>
              )}
            </>
          )}

          <div className="inv-card-dear">
            <p className="inv-card-dear-title">{eventCfg.dearTitle}</p>
            <p className="inv-card-dear-body">{eventCfg.dearBody}</p>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
