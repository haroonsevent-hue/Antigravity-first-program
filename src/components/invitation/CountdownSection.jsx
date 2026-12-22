'use client';

/**
 * CountdownSection
 * ────────────────
 * Live 3D flip countdown to the event date.
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { getCountdown } from './utils';

export default function CountdownSection({ data }) {
  const reduced = useReducedMotion();
  const [countdown, setCountdown] = useState(() =>
    getCountdown(data?.eventDate, data?.eventTime)
  );

  useEffect(() => {
    setCountdown(getCountdown(data?.eventDate, data?.eventTime));
    const interval = setInterval(() => {
      setCountdown(getCountdown(data?.eventDate, data?.eventTime));
    }, 1000);
    return () => clearInterval(interval);
  }, [data?.eventDate, data?.eventTime]);

  const isBirthday = data?.eventType === 'birthday';

  const sectionAnim = reduced
    ? {}
    : {
        initial: { opacity: 0, y: 24 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true },
        transition: { duration: 0.6 },
      };

  const units = [
    { label: 'Days', value: countdown.days },
    { label: 'Hours', value: countdown.hours },
    { label: 'Minutes', value: countdown.minutes },
    { label: 'Seconds', value: countdown.seconds },
  ];

  return (
    <section className="inv-countdown-section" style={{ perspective: 900 }}>
      <motion.div {...sectionAnim}>
        <h2 className="inv-section-script-title">
          {countdown.passed
            ? isBirthday
              ? 'Happy Birthday! The Party Has Begun!'
              : 'The Celebration Has Begun!'
            : isBirthday
            ? 'Countdown to the Party'
            : 'The Celebration Begins'}
        </h2>

        <div className="inv-ornament" style={{ marginTop: 12 }}>
          <div className="inv-ornament-line" />
          <div className="inv-ornament-diamond" />
          <div className="inv-ornament-line" />
        </div>

        {!countdown.passed && (
          <div className="inv-countdown-digits">
            {units.map((unit, i) => (
              <div
                key={unit.label}
                style={{ display: 'flex', alignItems: 'center', gap: 'clamp(6px, 2vw, 14px)' }}
              >
                <div className="inv-countdown-unit">
                  <div className="inv-countdown-card">
                    <AnimatePresence mode="popLayout">
                      <motion.span
                        key={unit.value}
                        className="inv-countdown-value"
                        initial={reduced ? false : { opacity: 0, rotateX: -75, y: -6 }}
                        animate={{ opacity: 1, rotateX: 0, y: 0 }}
                        exit={{ opacity: 0, rotateX: 75, y: 6 }}
                        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                      >
                        {String(unit.value).padStart(2, '0')}
                      </motion.span>
                    </AnimatePresence>
                  </div>
                  <span className="inv-countdown-label">{unit.label}</span>
                </div>
                {i < 3 && <span className="inv-countdown-separator">:</span>}
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </section>
  );
}
