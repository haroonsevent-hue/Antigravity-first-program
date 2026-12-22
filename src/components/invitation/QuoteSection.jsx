'use client';

/**
 * QuoteSection
 * ────────────
 * Displays the selected verse/quote with ornamental dividers.
 * Auto-detects RTL for Arabic/Urdu text.
 * Props: { data }
 */

import { motion, useReducedMotion } from 'framer-motion';

/* Simple regex to detect Arabic/Urdu characters */
const RTL_REGEX = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;

export default function QuoteSection({ data }) {
  const reduced = useReducedMotion();
  const quote = data.quote || '';
  if (!quote.trim()) return null;

  const isRtl = RTL_REGEX.test(quote);

  const anim = reduced ? {} : {
    initial: { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-50px' },
    transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] },
  };

  return (
    <section className="inv-quote-section">
      <motion.div {...anim}>
        {/* Top ornament */}
        <div className="inv-ornament">
          <div className="inv-ornament-line" />
          <div className="inv-ornament-diamond" />
          <div className="inv-ornament-line" />
        </div>

        <blockquote className={`inv-quote-text ${isRtl ? 'inv-quote-rtl' : ''}`}>
          {quote}
        </blockquote>

        {/* Bottom ornament */}
        <div className="inv-ornament">
          <div className="inv-ornament-line" />
          <div className="inv-ornament-diamond" />
          <div className="inv-ornament-line" />
        </div>
      </motion.div>
    </section>
  );
}

