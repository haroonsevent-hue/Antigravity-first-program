'use client';

/**
 * RsvpSection
 * ───────────
 * Call / WhatsApp RSVP buttons.
 * Props: { data }
 */

import { motion, useReducedMotion } from 'framer-motion';

export default function RsvpSection({ data }) {
  const reduced = useReducedMotion();

  const anim = reduced ? {} : {
    initial: { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-50px' },
    transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
  };

  const hasPhone = data.rsvpPhone?.trim();
  const hasWhatsApp = data.rsvpWhatsApp?.trim();

  if (!hasPhone && !hasWhatsApp) {
    return (
      <section className="inv-rsvp-section">
        <motion.div {...anim}>
          <div className="inv-ornament">
            <div className="inv-ornament-line" /><div className="inv-ornament-diamond" /><div className="inv-ornament-line" />
          </div>
          <p style={{ fontFamily: 'var(--inv-font-body)', fontStyle: 'italic', color: 'var(--inv-text-muted)', fontSize: 16 }}>
            Contact details coming soon
          </p>
        </motion.div>
      </section>
    );
  }

  return (
    <section className="inv-rsvp-section">
      <motion.div {...anim}>
        <div className="inv-ornament">
          <div className="inv-ornament-line" /><div className="inv-ornament-diamond" /><div className="inv-ornament-line" />
        </div>

        <h2 style={{
          fontFamily: 'var(--inv-font-heading)', fontSize: 13,
          letterSpacing: '0.35em', textTransform: 'uppercase',
          color: 'var(--inv-gold)', marginBottom: 8,
        }}>
          RSVP
        </h2>

        <p style={{
          fontFamily: 'var(--inv-font-body)', fontStyle: 'italic',
          color: 'var(--inv-text-light)', fontSize: 18, marginBottom: 24,
        }}>
          We would be honored by your presence
        </p>

        <div className="inv-rsvp-buttons">
          {hasPhone && (
            <a href={`tel:${data.rsvpPhone}`} className="inv-rsvp-btn inv-rsvp-call">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
              Call
            </a>
          )}

          {hasWhatsApp && (
            <a
              href={`https://wa.me/${data.rsvpWhatsApp.replace(/[^0-9]/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inv-rsvp-btn inv-rsvp-whatsapp"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
              </svg>
              WhatsApp
            </a>
          )}
        </div>
      </motion.div>
    </section>
  );
}

