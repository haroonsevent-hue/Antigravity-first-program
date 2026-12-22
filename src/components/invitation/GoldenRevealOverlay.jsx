'use client';

/**
 * GoldenRevealOverlay
 * ───────────────────
 * Signature golden transform & blinking/twinkling glitter burst
 * played when the invitation first reveals (and replayable in Studio).
 */

import { useMemo } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';

export default function GoldenRevealOverlay({ active, onComplete }) {
  const reduced = useReducedMotion();

  const stars = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        id: i,
        left: `${6 + ((i * 37) % 88)}%`,
        top: `${8 + ((i * 53) % 84)}%`,
        size: 10 + (i % 5) * 6,
        delay: (i % 7) * 0.09,
        duration: 0.8 + (i % 4) * 0.25,
      })),
    []
  );

  if (reduced || !active) return null;

  return (
    <AnimatePresence>
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 0.65, delay: 1.65, ease: 'easeOut' }}
        onAnimationComplete={() => onComplete?.()}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 9500,
          pointerEvents: 'none',
          overflow: 'hidden',
        }}
      >
        {/* Radial golden bloom */}
        <motion.div
          initial={{ scale: 0.15, opacity: 0.95 }}
          animate={{ scale: 2.6, opacity: 0 }}
          transition={{ duration: 1.45, ease: [0.16, 1, 0.3, 1] }}
          style={{
            position: 'absolute',
            left: '50%',
            top: '45%',
            width: '70vmax',
            height: '70vmax',
            marginLeft: '-35vmax',
            marginTop: '-35vmax',
            borderRadius: '50%',
            background:
              'radial-gradient(circle, rgba(255,245,205,0.95) 0%, rgba(212,175,55,0.65) 35%, rgba(197,160,89,0.2) 65%, transparent 75%)',
          }}
        />

        {/* Diagonal metallic gold shimmer sweep */}
        <motion.div
          initial={{ x: '-120%', opacity: 0.9 }}
          animate={{ x: '130%', opacity: 0 }}
          transition={{ duration: 1.35, ease: [0.22, 1, 0.36, 1] }}
          style={{
            position: 'absolute',
            top: '-20%',
            bottom: '-20%',
            width: '65%',
            transform: 'skewX(-22deg)',
            background:
              'linear-gradient(90deg, transparent 0%, rgba(255,243,196,0.22) 35%, rgba(255,230,145,0.75) 50%, rgba(255,243,196,0.22) 65%, transparent 100%)',
          }}
        />

        {/* Blinking / Twinkling 4-point golden stars */}
        {stars.map((s) => (
          <motion.svg
            key={s.id}
            viewBox="0 0 24 24"
            style={{
              position: 'absolute',
              left: s.left,
              top: s.top,
              width: s.size,
              height: s.size,
              filter: 'drop-shadow(0 0 8px rgba(255, 224, 130, 0.95))',
            }}
            initial={{ scale: 0, opacity: 0, rotate: 0 }}
            animate={{
              scale: [0, 1.35, 0.4, 1.15, 0],
              opacity: [0, 1, 0.45, 1, 0],
              rotate: [0, 45, 90],
            }}
            transition={{
              duration: s.duration,
              delay: s.delay,
              ease: 'easeInOut',
            }}
          >
            <path
              d="M12,0 L14.8,9.2 L24,12 L14.8,14.8 L12,24 L9.2,14.8 L0,12 L9.2,9.2 Z"
              fill="#FFF3C4"
            />
          </motion.svg>
        ))}
      </motion.div>
    </AnimatePresence>
  );
}
