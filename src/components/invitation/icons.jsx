/**
 * Timeline Icon Set
 * ─────────────────
 * Inline SVG icons for the wedding timeline section.
 * All icons are 24×24, gold line-art style, stroke-only.
 */
'use client';

export function TimelineIcon({ id, size = 24, color = 'currentColor' }) {
  const props = {
    width: size, height: size, viewBox: '0 0 24 24',
    fill: 'none', stroke: color, strokeWidth: 1.5,
    strokeLinecap: 'round', strokeLinejoin: 'round',
  };

  switch (id) {
    case 'arrival':
      return (
        <svg {...props}>
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );

    case 'entrance':
      return (
        <svg {...props}>
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" />
          <path d="M12 8v4l3 3" />
          <path d="M9 16s1.5-2 3-2 3 2 3 2" />
        </svg>
      );

    case 'ceremony':
      return (
        <svg {...props}>
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
          <path d="M12 6v4" />
          <path d="M10 8h4" />
        </svg>
      );

    case 'prayer':
      return (
        <svg {...props}>
          <path d="M12 2L2 7l10 5 10-5-10-5z" />
          <path d="M2 17l10 5 10-5" />
          <path d="M2 12l10 5 10-5" />
        </svg>
      );

    case 'ring':
      return (
        <svg {...props}>
          <circle cx="9" cy="12" r="5" />
          <circle cx="15" cy="12" r="5" />
          <path d="M12 7.5v9" opacity="0.4" />
        </svg>
      );

    case 'dinner':
      return (
        <svg {...props}>
          <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
          <path d="M7 2v20" />
          <path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
        </svg>
      );

    case 'cake':
      return (
        <svg {...props}>
          <path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8" />
          <path d="M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1" />
          <path d="M2 21h20" />
          <path d="M7 8v3" />
          <path d="M12 8v3" />
          <path d="M17 8v3" />
          <path d="M7 4h.01" />
          <path d="M12 4h.01" />
          <path d="M17 4h.01" />
        </svg>
      );

    case 'dance':
      return (
        <svg {...props}>
          <circle cx="12" cy="4" r="2" />
          <path d="M12 6v4" />
          <path d="M8 10l4 4 4-4" />
          <path d="M10 18l2-4 2 4" />
          <path d="M6 8l3 2" />
          <path d="M18 8l-3 2" />
        </svg>
      );

    case 'photo':
      return (
        <svg {...props}>
          <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
          <circle cx="12" cy="13" r="3" />
        </svg>
      );

    case 'sendoff':
      return (
        <svg {...props}>
          <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
        </svg>
      );

    case 'mehndi':
      return (
        <svg {...props}>
          <path d="M7 20l5-5 5 5" />
          <path d="M12 15V4" />
          <path d="M9 7c0-1.5 1.5-3 3-3s3 1.5 3 3-1.5 2-3 3-3 1.5-3 3" />
          <circle cx="12" cy="18" r="1" fill={color} />
        </svg>
      );

    case 'sangeet':
    case 'music':
      return (
        <svg {...props}>
          <path d="M9 18V5l12-2v13" />
          <circle cx="6" cy="18" r="3" />
          <circle cx="18" cy="16" r="3" />
        </svg>
      );

    case 'gift':
      return (
        <svg {...props}>
          <rect x="3" y="8" width="18" height="4" rx="1" />
          <path d="M12 8v13" />
          <path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
          <path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5" />
        </svg>
      );

    default:
      /* Fallback: simple circle */
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="4" />
          <circle cx="12" cy="12" r="8" opacity="0.3" />
        </svg>
      );
  }
}

/* Helper floral base shared by TimelineIllustration */
function MiniFloralBase() {
  return (
    <g>
      {[
        [24, 92, -30],
        [36, 96, 15],
        [76, 92, 30],
        [64, 96, -15],
      ].map(([x, y, rot], idx) => (
        <path
          key={idx}
          d="M0,0 C4,-7 6,-15 0,-22 C-6,-15 -4,-7 0,0 Z"
          fill="#E5D5B5"
          fillOpacity="0.6"
          stroke="#B89855"
          strokeWidth="0.6"
          transform={`translate(${x},${y}) rotate(${rot})`}
        />
      ))}
      <g transform="translate(26, 94) scale(0.55)">
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <ellipse key={a} cx="0" cy="-8" rx="6" ry="8" fill="#FFFDF8" stroke="#C5A059" strokeWidth="0.8" transform={`rotate(${a})`} />
        ))}
        <circle cx="0" cy="0" r="3.5" fill="#D4AF37" />
      </g>
      <g transform="translate(94, 94) scale(0.55)">
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <ellipse key={a} cx="0" cy="-8" rx="6" ry="8" fill="#FFFDF8" stroke="#C5A059" strokeWidth="0.8" transform={`rotate(${a})`} />
        ))}
        <circle cx="0" cy="0" r="3.5" fill="#D4AF37" />
      </g>
    </g>
  );
}

/**
 * Ornate gold line-art illustrations (~104px) matching the reference timeline.
 */
export function TimelineIllustration({ id, size = 104 }) {
  const wrapProps = {
    width: size,
    height: size,
    viewBox: '0 0 120 120',
    fill: 'none',
    xmlns: 'http://www.w3.org/2000/svg',
  };

  switch (id) {
    case 'arrival':
      /* Ornate open double-door archway with floral corners */
      return (
        <svg {...wrapProps}>
          <path d="M26,98 L26,44 Q26,18 60,12 Q94,18 94,44 L94,98" stroke="#C5A059" strokeWidth="1.4" fill="#FAF6EC" fillOpacity="0.5" />
          <path d="M34,98 L34,46 Q34,26 60,21 Q86,26 86,46 L86,98" stroke="#C5A059" strokeWidth="1" />
          {/* Open doors */}
          <path d="M34,48 L48,54 L48,96 L34,98 Z" fill="#F2E8D2" stroke="#B89855" strokeWidth="0.9" />
          <path d="M86,48 L72,54 L72,96 L86,98 Z" fill="#F2E8D2" stroke="#B89855" strokeWidth="0.9" />
          <circle cx="60" cy="10" r="2.5" fill="#C5A059" />
          <MiniFloralBase />
        </svg>
      );

    case 'entrance':
      /* Elegant bride silhouette with flowing gown & floral arches */
      return (
        <svg {...wrapProps}>
          {/* Left & right mini floral arches */}
          <path d="M16,96 L16,66 Q24,56 32,66 L32,96" stroke="#C5A059" strokeWidth="1" />
          <path d="M88,96 L88,66 Q96,56 104,66 L104,96" stroke="#C5A059" strokeWidth="1" />
          {/* Bride */}
          <circle cx="60" cy="28" r="6" fill="#E8D8B8" stroke="#B89855" strokeWidth="1" />
          <path d="M52,40 Q60,36 68,40 L84,98 L36,98 Z" fill="#FAF6EC" stroke="#C5A059" strokeWidth="1.2" />
          <path d="M54,26 Q60,20 66,26 L78,76 Q60,72 42,76 Z" fill="#FFFFFF" fillOpacity="0.65" stroke="#D4C096" strokeWidth="0.8" />
          <MiniFloralBase />
        </svg>
      );

    case 'prayer':
    case 'ceremony':
      /* Scalloped prayer arch with hanging lantern & prayer mat */
      return (
        <svg {...wrapProps}>
          <path d="M28,98 L28,42 C28,26 42,18 60,12 C78,18 92,26 92,42 L92,98 Z" fill="#FAF6EC" stroke="#C5A059" strokeWidth="1.3" />
          <path d="M36,96 L36,44 C36,32 46,24 60,19 C74,24 84,32 84,44 L84,96" stroke="#C5A059" strokeWidth="0.8" />
          {/* Hanging lantern */}
          <line x1="74" y1="26" x2="74" y2="42" stroke="#B89855" strokeWidth="0.8" />
          <rect x="70" y="42" width="8" height="11" rx="1.5" fill="#FFEAA7" stroke="#B89855" strokeWidth="0.9" />
          {/* Prayer mat / podium */}
          <path d="M44,96 L50,74 L70,74 L76,96 Z" fill="#EDE1C7" stroke="#B89855" strokeWidth="1" />
          <MiniFloralBase />
        </svg>
      );

    case 'dinner':
      /* Ornate silver/gold serving cloche dome with floral base */
      return (
        <svg {...wrapProps}>
          <ellipse cx="60" cy="74" rx="34" ry="8" fill="#F2E8D2" stroke="#B89855" strokeWidth="1.2" />
          <path d="M30,72 C30,46 44,36 60,36 C76,36 90,46 90,72 Z" fill="#FAF6EC" stroke="#C5A059" strokeWidth="1.3" />
          <circle cx="60" cy="32" r="4" fill="#D4AF37" stroke="#9A7B3C" strokeWidth="0.8" />
          <path d="M42,56 Q60,48 78,56" stroke="#D4C096" strokeWidth="0.8" />
          <MiniFloralBase />
        </svg>
      );

    case 'cake':
      /* Tiered celebration cake with glowing candles */
      return (
        <svg {...wrapProps}>
          <ellipse cx="60" cy="86" rx="36" ry="7" fill="#F2E8D2" stroke="#B89855" strokeWidth="1.2" />
          <rect x="34" y="64" width="52" height="20" rx="4" fill="#FAF6EC" stroke="#C5A059" strokeWidth="1.3" />
          <rect x="42" y="46" width="36" height="18" rx="4" fill="#FFFDF8" stroke="#C5A059" strokeWidth="1.2" />
          <path d="M42,54 Q48,59 54,54 Q60,59 66,54 Q72,59 78,54" stroke="#D4AF37" strokeWidth="1.2" fill="none" />
          <line x1="50" y1="36" x2="50" y2="46" stroke="#C5A059" strokeWidth="1.6" />
          <line x1="60" y1="33" x2="60" y2="46" stroke="#C5A059" strokeWidth="1.6" />
          <line x1="70" y1="36" x2="70" y2="46" stroke="#C5A059" strokeWidth="1.6" />
          <circle cx="50" cy="33" r="2.2" fill="#FFB142" />
          <circle cx="60" cy="30" r="2.5" fill="#FFB142" />
          <circle cx="70" cy="33" r="2.2" fill="#FFB142" />
          <MiniFloralBase />
        </svg>
      );

    case 'balloons':
      /* Festive floating balloons */
      return (
        <svg {...wrapProps}>
          <ellipse cx="46" cy="46" rx="14" ry="18" fill="#FAF6EC" stroke="#C5A059" strokeWidth="1.3" />
          <ellipse cx="72" cy="40" rx="13" ry="17" fill="#F2E8D2" stroke="#C5A059" strokeWidth="1.3" />
          <ellipse cx="59" cy="54" rx="12" ry="15" fill="#FFFDF8" stroke="#D4AF37" strokeWidth="1.3" />
          <path d="M46,64 Q44,78 52,92" stroke="#B89855" strokeWidth="1" fill="none" />
          <path d="M72,57 Q74,74 66,92" stroke="#B89855" strokeWidth="1" fill="none" />
          <path d="M59,69 Q59,80 59,92" stroke="#B89855" strokeWidth="1" fill="none" />
          <MiniFloralBase />
        </svg>
      );

    case 'games':
      /* Sparkle stars & party celebration */
      return (
        <svg {...wrapProps}>
          <polygon points="60,24 66,44 86,44 70,56 76,76 60,64 44,76 50,56 34,44 54,44" fill="#FAF6EC" stroke="#C5A059" strokeWidth="1.3" />
          <circle cx="34" cy="30" r="3" fill="#D4AF37" />
          <circle cx="86" cy="28" r="2.5" fill="#D4AF37" />
          <circle cx="88" cy="72" r="3" fill="#C5A059" />
          <MiniFloralBase />
        </svg>
      );

    case 'music':
    case 'dance':
    case 'sangeet':
      /* Celebratory drum & music notes with floral wreath */
      return (
        <svg {...wrapProps}>
          {/* Drum */}
          <ellipse cx="60" cy="54" rx="22" ry="7" fill="#FAF6EC" stroke="#C5A059" strokeWidth="1.2" />
          <path d="M38,54 L38,78 Q60,86 82,78 L82,54" fill="#F2E8D2" stroke="#C5A059" strokeWidth="1.2" />
          <path d="M42,58 L50,78 L58,58 L66,78 L74,58 L80,76" stroke="#B89855" strokeWidth="0.9" />
          {/* Drumsticks */}
          <line x1="36" y1="36" x2="56" y2="52" stroke="#9A7B3C" strokeWidth="1.4" strokeLinecap="round" />
          <line x1="84" y1="36" x2="64" y2="52" stroke="#9A7B3C" strokeWidth="1.4" strokeLinecap="round" />
          {/* Music notes */}
          <path d="M54,28 L54,18 L64,16 L64,26" stroke="#C5A059" strokeWidth="1" />
          <circle cx="52" cy="28" r="2" fill="#C5A059" />
          <circle cx="62" cy="26" r="2" fill="#C5A059" />
          <MiniFloralBase />
        </svg>
      );

    case 'ring':
      /* Intertwined rings with floral arch */
      return (
        <svg {...wrapProps}>
          <circle cx="50" cy="60" r="16" stroke="#C5A059" strokeWidth="2" fill="none" />
          <circle cx="70" cy="60" r="16" stroke="#B89855" strokeWidth="2" fill="none" />
          <polygon points="50,39 54,44 50,48 46,44" fill="#FFF8E7" stroke="#C5A059" strokeWidth="0.9" />
          <MiniFloralBase />
        </svg>
      );

    default:
      /* Default ornate floral medallion */
      return (
        <svg {...wrapProps}>
          <circle cx="60" cy="56" r="22" fill="#FAF6EC" stroke="#C5A059" strokeWidth="1.2" />
          <circle cx="60" cy="56" r="16" stroke="#C5A059" strokeWidth="0.7" strokeDasharray="3 3" />
          <svg x="48" y="44" width="24" height="24" viewBox="0 0 24 24">
            <TimelineIcon id={id} size={24} color="#9A7B3C" />
          </svg>
          <MiniFloralBase />
        </svg>
      );
  }
}

