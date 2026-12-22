'use client';

/**
 * SharePanel
 * ──────────
 * Copy link, WhatsApp share, QR code download.
 * Props: { inviteId, groomName, brideName, eventType }
 */

import { useState, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import { copyToClipboard, getWhatsAppShareUrl, getEventTitle } from './utils';

export default function SharePanel({ inviteId, data, groomName, brideName, eventType }) {
  const reduced = useReducedMotion();
  const [copied, setCopied] = useState(false);
  const qrRef = useRef(null);

  const inviteUrl = typeof window !== 'undefined'
    ? `${window.location.origin}/invite/${inviteId}`
    : `/invite/${inviteId}`;

  const title = data
    ? getEventTitle(data)
    : getEventTitle({ groomName, brideName, eventType });
  const shareText = `You're invited to ${title}!`;

  /* ── Copy link ─────────────────────────── */
  const handleCopy = async () => {
    await copyToClipboard(inviteUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  /* ── Download QR as PNG ────────────────── */
  const handleDownloadQR = () => {
    const svgEl = qrRef.current?.querySelector('svg');
    if (!svgEl) return;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const svgData = new XMLSerializer().serializeToString(svgEl);
    const img = new Image();
    const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);

    img.onload = () => {
      canvas.width = 512;
      canvas.height = 512;
      // White background
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, 512, 512);
      ctx.drawImage(img, 32, 32, 448, 448);
      URL.revokeObjectURL(url);

      const pngUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = pngUrl;
      a.download = `invitation-${inviteId}-qr.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    };
    img.src = url;
  };

  const anim = (delay = 0) => reduced ? {} : {
    initial: { opacity: 0, y: 10 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.4, delay },
  };

  return (
    <div>
      <div className="inv-share-panel">
        {/* Copy link */}
        <motion.button className="inv-share-btn" onClick={handleCopy} {...anim(0)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
          </svg>
          {copied ? 'Copied!' : 'Copy Link'}
        </motion.button>

        {/* WhatsApp */}
        <motion.a
          className="inv-share-btn"
          href={getWhatsAppShareUrl(shareText, inviteUrl)}
          target="_blank"
          rel="noopener noreferrer"
          {...anim(0.1)}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#25D366" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
          </svg>
          WhatsApp
        </motion.a>

        {/* Download QR */}
        <motion.button className="inv-share-btn" onClick={handleDownloadQR} {...anim(0.2)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" />
            <rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" />
          </svg>
          Download QR
        </motion.button>
      </div>

      {/* QR Code display */}
      <motion.div
        ref={qrRef}
        style={{
          marginTop: 20, display: 'flex', justifyContent: 'center',
        }}
        {...anim(0.3)}
      >
        <div style={{
          padding: 16, background: 'white', borderRadius: 8,
          border: '1px solid var(--inv-taupe)',
          boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
        }}>
          <QRCodeSVG value={inviteUrl} size={140} fgColor="#3c3527" bgColor="#FFFFFF" />
        </div>
      </motion.div>
    </div>
  );
}

