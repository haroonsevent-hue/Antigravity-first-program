'use client';

/**
 * InvitationFooter
 * ────────────────
 * Company credit + "Create your own" CTA.
 */

import { motion, useReducedMotion } from 'framer-motion';

export default function InvitationFooter() {
  const reduced = useReducedMotion();

  const anim = reduced ? {} : {
    initial: { opacity: 0 },
    whileInView: { opacity: 1 },
    viewport: { once: true },
    transition: { duration: 0.6 },
  };

  return (
    <footer className="inv-footer">
      <motion.div {...anim}>
        <div className="inv-ornament">
          <div className="inv-ornament-line" />
          <div className="inv-ornament-diamond" />
          <div className="inv-ornament-line" />
        </div>

        <p className="inv-footer-brand">
          Designed with ♥ by{' '}
          <a href="/" target="_blank" rel="noopener noreferrer">
            Haroon&apos;s Weddings &amp; Events
          </a>
        </p>

        <div className="inv-footer-cta" style={{ marginTop: 20 }}>
          <a href="/create-invitation" className="inv-btn inv-btn-gold">
            Create Your Own Invitation
          </a>
        </div>
      </motion.div>
    </footer>
  );
}

