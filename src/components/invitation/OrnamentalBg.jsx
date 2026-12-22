'use client';

/**
 * OrnamentalBg
 * ────────────
 * Rich layered luxury background: ambient golden radial glow,
 * subtle repeating SVG damask / mandala / celebration watermark,
 * and ornate double-line golden frame with corner filigree.
 */

export default function OrnamentalBg({ eventType = 'wedding', contained = false }) {
  const isBirthday = eventType === 'birthday';
  const pos = contained ? 'absolute' : 'fixed';

  return (
    <div
      aria-hidden="true"
      style={{
        position: pos,
        inset: 0,
        pointerEvents: 'none',
        zIndex: 0,
        overflow: 'hidden',
      }}
    >
      {/* Ambient golden aura */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at 50% 18%, var(--inv-gold-glow) 0%, transparent 55%), radial-gradient(circle at 15% 82%, var(--inv-gold-glow) 0%, transparent 48%), radial-gradient(circle at 85% 75%, var(--inv-gold-glow) 0%, transparent 48%)',
          opacity: 0.75,
        }}
      />

      {/* Repeating Damask / Starburst SVG Watermark */}
      <svg
        width="100%"
        height="100%"
        xmlns="http://www.w3.org/2000/svg"
        style={{ position: 'absolute', inset: 0, opacity: 0.085 }}
      >
        <defs>
          <pattern
            id={isBirthday ? 'inv-pat-party' : 'inv-pat-damask'}
            width="120"
            height="120"
            patternUnits="userSpaceOnUse"
          >
            {isBirthday ? (
              <g fill="none" stroke="var(--inv-gold)" strokeWidth="1">
                <polygon points="60,18 66,38 86,38 70,50 76,70 60,58 44,70 50,50 34,38 54,38" />
                <circle cx="20" cy="20" r="6" />
                <circle cx="100" cy="100" r="5" />
                <path d="M12,96 Q24,84 36,96" />
                <path d="M84,24 Q96,12 108,24" />
              </g>
            ) : (
              <g fill="none" stroke="var(--inv-gold)" strokeWidth="0.9">
                <path d="M60,10 C72,26 88,36 88,60 C88,84 72,94 60,110 C48,94 32,84 32,60 C32,36 48,26 60,10 Z" />
                <circle cx="60" cy="60" r="14" />
                <circle cx="60" cy="60" r="4" fill="var(--inv-gold)" />
                <path d="M0,60 C16,48 24,32 24,0 M120,60 C104,48 96,32 96,0 M0,60 C16,72 24,88 24,120 M120,60 C104,72 96,88 96,120" />
              </g>
            )}
          </pattern>
        </defs>
        <rect
          width="100%"
          height="100%"
          fill={`url(#${isBirthday ? 'inv-pat-party' : 'inv-pat-damask'})`}
        />
      </svg>

      {/* Ornate Double Golden Page Frame */}
      <div
        style={{
          position: 'absolute',
          inset: '12px',
          border: '1px solid var(--inv-border)',
          borderRadius: '4px',
          opacity: 0.65,
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: '18px',
          border: '0.5px solid var(--inv-border)',
          borderRadius: '2px',
          opacity: 0.4,
        }}
      />
    </div>
  );
}
