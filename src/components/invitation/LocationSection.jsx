'use client';

/**
 * LocationSection
 * ───────────────
 * Venue details, Google Maps embed, directions, calendar button,
 * and decorative venue/palm silhouette matching the reference.
 * Props: { data }
 */

import { motion, useReducedMotion } from 'framer-motion';
import { getMapEmbedUrl, getDirectionsUrl, buildICS, downloadFile, getEventTitle } from './utils';

export default function LocationSection({ data }) {
  const reduced = useReducedMotion();

  const anim = (delay = 0) =>
    reduced
      ? {}
      : {
        initial: { opacity: 0, y: 24 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, margin: '-50px' },
        transition: { duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] },
      };

  const handleAddToCalendar = () => {
    const title = getEventTitle(data);
    const location = `${data.venueName}${data.hallName ? ', ' + data.hallName : ''}, ${data.venueAddress}`;

    const ics = buildICS({
      title,
      description: `You are invited to ${title}`,
      location,
      startDate: `${data.eventDate}T${data.eventTime || '00:00'}`,
    });

    downloadFile(ics, `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.ics`);
  };

  return (
    <section className="inv-location-section">
      {/* Right-side floral accent */}
      <svg
        viewBox="0 0 120 140"
        xmlns="http://www.w3.org/2000/svg"
        style={{
          position: 'absolute',
          top: 12,
          right: -10,
          width: 110,
          height: 130,
          pointerEvents: 'none',
          opacity: 0.75,
        }}
      >
        <g transform="translate(70, 62)">
          {[
            [-14, 18, -35],
            [-22, -4, -65],
            [-8, -22, -20],
          ].map(([x, y, rot], idx) => (
            <path
              key={idx}
              d="M0,0 C6,-10 10,-20 0,-30 C-10,-20 -6,-10 0,0 Z"
              fill="#D8C7A6"
              fillOpacity="0.55"
              stroke="#B49F75"
              strokeWidth="0.6"
              transform={`translate(${x},${y}) rotate(${rot})`}
            />
          ))}
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <ellipse
              key={a}
              cx="0"
              cy="-11"
              rx="7.5"
              ry="10"
              fill="#FAF7F0"
              stroke="#DDD3C0"
              strokeWidth="0.7"
              transform={`rotate(${a})`}
            />
          ))}
          <circle cx="0" cy="0" r="4.5" fill="#E6C987" />
        </g>
      </svg>

      <motion.div {...anim(0)}>
        <h2 className="inv-section-script-title">Location</h2>
        <div className="inv-ornament" style={{ marginTop: 12 }}>
          <div className="inv-ornament-line" />
          <div className="inv-ornament-diamond" />
          <div className="inv-ornament-line" />
        </div>

        {data.city && <p className="inv-location-city">{data.city}</p>}
        <p className="inv-location-venue">{data.venueName}</p>
        {data.hallName && <p className="inv-location-hall">{data.hallName}</p>}
      </motion.div>

      {/* Map embed */}
      {data.venueAddress && (
        <motion.div className="inv-map-container" {...anim(0.18)}>
          <iframe
            src={getMapEmbedUrl(data.venueAddress)}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="Venue Location"
          />
        </motion.div>
      )}

      {/* Action buttons */}
      <motion.div className="inv-location-buttons" {...anim(0.26)}>
        {data.venueAddress && (
          <>
            <a
              href={getDirectionsUrl(data.venueAddress)}
              target="_blank"
              rel="noopener noreferrer"
              className="inv-btn inv-btn-gold"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              Get Directions
            </a>
            <a
              href={getDirectionsUrl(data.venueAddress)}
              target="_blank"
              rel="noopener noreferrer"
              className="inv-btn inv-btn-outline"
            >
              Open in Google Maps
            </a>
          </>
        )}
        <button onClick={handleAddToCalendar} className="inv-btn inv-btn-outline">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          Add to Calendar
        </button>
      </motion.div>

        {/* Decorative illustrated Taj Mahal & palm silhouette */}
        <motion.div {...anim(0.35)} style={{ marginTop: 42, opacity: 0.42, textAlign: 'center' }}>
          <svg
            viewBox="0 0 460 175"
            width="100%"
            style={{ maxWidth: 480, margin: '0 auto' }}
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Left palm tree */}
            <path d="M52,160 Q56,120 50,82" stroke="var(--inv-gold-dark)" strokeWidth="2.2" />
            <path d="M50,82 Q32,72 20,84 M50,82 Q38,64 28,68 M50,82 Q66,66 76,76 M50,82 Q68,80 78,94" stroke="var(--inv-gold-dark)" strokeWidth="1.4" strokeLinecap="round" />

            {/* Right palm tree */}
            <path d="M408,160 Q404,120 410,82" stroke="var(--inv-gold-dark)" strokeWidth="2.2" />
            <path d="M410,82 Q392,72 380,84 M410,82 Q398,64 388,68 M410,82 Q426,66 436,76 M410,82 Q428,80 438,94" stroke="var(--inv-gold-dark)" strokeWidth="1.4" strokeLinecap="round" />

          {/* Plinth / Terrace base */ }
              < rect x = "86" y = "148" width = "288" height = "12" rx = "1" fill = "var(--inv-bg-alt)" stroke = "var(--inv-gold)" strokeWidth = "1.2" />
              <line x1="76" y1="160" x2="384" y2="160" stroke="var(--inv-gold)" strokeWidth="1.4" />

          {/* Outer Left & Right Minarets */ }
          {
                [100, 352].map((mx) => (
                  <g key={`outer-${mx}`}>
                    <rect x={mx} y="62" width="8" height="86" fill="var(--inv-bg-alt)" stroke="var(--inv-gold)" strokeWidth="1" />
                    <line x1={mx - 2} y1="88" x2={mx + 10} y2="88" stroke="var(--inv-gold)" strokeWidth="1" />
                    <line x1={mx - 2} y1="116" x2={mx + 10} y2="116" stroke="var(--inv-gold)" strokeWidth="1" />
                    <path d={`M${mx},62 Q${mx + 4},52 ${mx + 8},62 Z`} fill="var(--inv-gold-light)" stroke="var(--inv-gold)" strokeWidth="0.9" />
                    <line x1={mx + 4} y1="47" x2={mx + 4} y2="54" stroke="var(--inv-gold)" strokeWidth="0.9" />
                  </g>
                ))
              }

          {/* Inner Left & Right Minarets */ }
          {
                [132, 322].map((mx) => (
                  <g key={`inner-${mx}`}>
                    <rect x={mx} y="74" width="6" height="74" fill="var(--inv-bg-alt)" stroke="var(--inv-gold)" strokeWidth="0.9" />
                    <line x1={mx - 2} y1="98" x2={mx + 8} y2="98" stroke="var(--inv-gold)" strokeWidth="0.9" />
                    <line x1={mx - 2} y1="122" x2={mx + 8} y2="122" stroke="var(--inv-gold)" strokeWidth="0.9" />
                    <path d={`M${mx},74 Q${mx + 3},65 ${mx + 6},74 Z`} fill="var(--inv-gold-light)" stroke="var(--inv-gold)" strokeWidth="0.8" />
                    <line x1={mx + 3} y1="61" x2={mx + 3} y2="67" stroke="var(--inv-gold)" strokeWidth="0.8" />
                  </g>
                ))
              }

          {/* Main Taj Mahal Mausoleum Body */ }
              < rect x = "150" y = "92" width = "160" height = "56" fill = "var(--inv-card-bg)" stroke = "var(--inv-gold)" strokeWidth = "1.3" />

              {/* Central Grand Onion Dome */ }
              < path
            d = "M196,74 C192,50 208,32 230,24 C252,32 268,50 264,74 Z"
            fill = "var(--inv-card-bg)"
            stroke = "var(--inv-gold)"
            strokeWidth = "1.4"
              />
              <rect x="196" y="74" width="68" height="18" fill="var(--inv-bg-alt)" stroke="var(--inv-gold)" strokeWidth="1.1" />
          {/* Finial spire */ }
              < line x1 = "230" y1 = "10" x2 = "230" y2 = "25" stroke = "var(--inv-gold)" strokeWidth = "1.4" />
              <circle cx="230" cy="14" r="2.2" fill="var(--inv-gold)" />

          {/* Flanking Chhatris (small domes) */ }
          {
                [174, 286].map((cx) => (
                  <g key={`chhatri-${cx}`}>
                    <rect x={cx - 10} y="80" width="20" height="12" fill="var(--inv-bg-alt)" stroke="var(--inv-gold)" strokeWidth="0.9" />
                    <path
                      d={`M${cx - 12},80 C${cx - 12},68 ${cx - 4},62 ${cx},60 C${cx + 4},62 ${cx + 12},68 ${cx + 12},80 Z`}
                      fill="var(--inv-card-bg)"
                      stroke="var(--inv-gold)"
                      strokeWidth="1.1"
                    />
                    <line x1={cx} y1="53" x2={cx} y2="60" stroke="var(--inv-gold)" strokeWidth="0.9" />
                  </g>
                ))
              }

          {/* Central Pishtaq / Grand Pointed Arch */ }
              < rect x = "206" y = "88" width = "48" height = "60" fill = "var(--inv-card-bg)" stroke = "var(--inv-gold)" strokeWidth = "1.2" />
          <path
            d="M214,148 L214,116 C214,104 222,96 230,94 C238,96 246,104 246,116 L246,148 Z"
            fill="var(--inv-bg-alt)"
            stroke="var(--inv-gold)"
            strokeWidth="1.2"
          />
          <path
            d="M222,148 L222,124 C222,118 226,114 230,112 C234,114 238,118 238,124 L238,148 Z"
            fill="var(--inv-gold)"
            fillOpacity="0.18"
            stroke="var(--inv-gold)"
            strokeWidth="0.8"
          />

          {/* Side double-tiered arched niches */ }
          {
                [164, 186, 266, 288].map((ax) => (
                  <g key={`niche-${ax}`}>
                    <path
                      d={`M${ax},118 L${ax},104 C${ax},99 ${ax + 4},96 ${ax + 7},95 C${ax + 10},96 ${ax + 14},99 ${ax + 14},104 L${ax + 14},118 Z`}
                      fill="var(--inv-bg-alt)"
                      stroke="var(--inv-gold)"
                      strokeWidth="0.9"
                    />
                    <path
                      d={`M${ax},148 L${ax},130 C${ax},125 ${ax + 4},122 ${ax + 7},121 C${ax + 10},122 ${ax + 14},125 ${ax + 14},130 L${ax + 14},148 Z`}
                      fill="var(--inv-bg-alt)"
                      stroke="var(--inv-gold)"
                      strokeWidth="0.9"
                    />
                  </g>
                ))
              }
        </svg>
        </motion.div>
    </section>
  );
}
