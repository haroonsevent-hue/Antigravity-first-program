'use client';

/**
 * TimelineSection
 * ───────────────
 * Vertical gold timeline with scroll-driven spine progress,
 * 3D alternating card entrances, and event-specific illustrations.
 */

import { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { TimelineIllustration } from './icons';
import { formatTime } from './utils';
import { getEventConfig } from './theme';

export default function TimelineSection({ data }) {
  const reduced = useReducedMotion();
  const timelineRef = useRef(null);
  const entries = data?.timeline || [];
  if (entries.length === 0) return null;

  const eventCfg = getEventConfig(data?.eventType);

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 75%', 'end 65%'],
  });
  const spineScaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section className="inv-timeline-section" style={{ perspective: 1100 }}>
      <motion.div
        style={{ textAlign: 'center' }}
        {...(reduced
          ? {}
          : {
              initial: { opacity: 0, y: 20 },
              whileInView: { opacity: 1, y: 0 },
              viewport: { once: true },
              transition: { duration: 0.6 },
            })}
      >
        <h2 className="inv-section-script-title">{eventCfg.label} Timeline</h2>
        <div className="inv-ornament" style={{ marginTop: 12 }}>
          <div className="inv-ornament-line" />
          <div className="inv-ornament-diamond" />
          <div className="inv-ornament-line" />
        </div>
      </motion.div>

      <div ref={timelineRef} className="inv-timeline">
        {/* Background track + scroll-driven animated gold spine */}
        <div className="inv-timeline-line-track" />
        <motion.div
          className="inv-timeline-line"
          style={
            reduced
              ? undefined
              : {
                  scaleY: spineScaleY,
                  transformOrigin: 'top center',
                }
          }
        />
        <div className="inv-timeline-jewel" />
        <div className="inv-timeline-jewel-bottom" />

        {entries.map((entry, i) => {
          const illustrationOnLeft = i % 2 === 0;
          const rowAnim = reduced
            ? {}
            : {
                initial: {
                  opacity: 0,
                  y: 28,
                  rotateY: illustrationOnLeft ? -14 : 14,
                },
                whileInView: { opacity: 1, y: 0, rotateY: 0 },
                viewport: { once: true, margin: '-40px' },
                transition: { duration: 0.65, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] },
              };

          const illustrationCell = (
            <div className="inv-timeline-cell">
              <motion.div
                className="inv-timeline-icon-box"
                whileHover={reduced ? undefined : { scale: 1.08, rotateZ: illustrationOnLeft ? -3 : 3 }}
                transition={{ type: 'spring', stiffness: 250, damping: 18 }}
              >
                <TimelineIllustration id={entry.icon || 'ceremony'} size={96} />
              </motion.div>
            </div>
          );

          const textCell = (
            <div className="inv-timeline-cell">
              <div className="inv-timeline-time">
                {entry.time ? formatTime(entry.time) : entry.time}
              </div>
              <div className="inv-timeline-title">{entry.title}</div>
            </div>
          );

          return (
            <motion.div key={i} className="inv-timeline-row" {...rowAnim}>
              {illustrationOnLeft ? illustrationCell : textCell}
              {illustrationOnLeft ? textCell : illustrationCell}
              <div className="inv-timeline-entry-dot" />
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
