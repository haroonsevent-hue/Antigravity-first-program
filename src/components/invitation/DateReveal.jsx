'use client';

/**
 * DateReveal
 * ──────────
 * "The Date" section with 3D-perspective scratch-to-reveal tiles
 * (Day, Month, Year), quick Reveal All button, and weekday reveal.
 */

import { useState, useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import ScratchCanvas from './ScratchCanvas';
import { formatDate } from './utils';

export default function DateReveal({ data }) {
  const reduced = useReducedMotion();
  const [revealed, setRevealed] = useState([false, false, false]);
  const [isTouch, setIsTouch] = useState(false);

  useEffect(() => {
    setIsTouch('ontouchstart' in window);
  }, []);

  const { day, month, year, weekday } = formatDate(data?.eventDate);

  const tiles = [
    { label: 'Day', value: day },
    { label: 'Month', value: month },
    { label: 'Year', value: year },
  ];

  const revealTile = (idx) => {
    setRevealed((prev) => {
      const next = [...prev];
      next[idx] = true;
      return next;
    });
  };

  const revealAll = () => setRevealed([true, true, true]);
  const allRevealed = revealed.every(Boolean);

  const anim = reduced
    ? {}
    : {
        initial: { opacity: 0, y: 24 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true },
        transition: { duration: 0.65 },
      };

  return (
    <section className="inv-date-section">
      <motion.div {...anim}>
        <h2 className="inv-section-script-title">Save The Date</h2>

        <p className="inv-date-subtitle">
          <span style={{ color: 'var(--inv-gold)' }}>✦</span>
          <span>Scratch or tap to reveal</span>
          <span style={{ color: 'var(--inv-gold)' }}>✦</span>
        </p>

        <div className="inv-date-tiles" style={{ perspective: 900 }}>
          {tiles.map((tile, i) => (
            <motion.div
              className="inv-date-tile-wrap"
              key={tile.label}
              whileHover={reduced ? undefined : { y: -4, rotateX: 6, rotateY: i === 0 ? -6 : i === 2 ? 6 : 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            >
              <div className="inv-date-tile">
                <div className="inv-date-tile-revealed">
                  <span className="inv-date-tile-value">{tile.value}</span>
                </div>
                {!revealed[i] && (
                  <ScratchCanvas
                    width={106}
                    height={106}
                    onReveal={() => revealTile(i)}
                  />
                )}
              </div>
              <span className="inv-date-tile-label-below">{tile.label}</span>
            </motion.div>
          ))}
        </div>

        {allRevealed && weekday && (
          <motion.p
            style={{
              fontFamily: 'var(--inv-font-script)',
              fontSize: 30,
              color: 'var(--inv-gold)',
              marginTop: 18,
            }}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            {weekday}
          </motion.p>
        )}

        {!allRevealed && (
          <div style={{ marginTop: 18 }}>
            {isTouch && <p className="inv-date-hint">Swipe or tap each tile</p>}
            <button
              type="button"
              onClick={revealAll}
              className="inv-reveal-all-btn"
            >
              Reveal Date
            </button>
          </div>
        )}
      </motion.div>
    </section>
  );
}
