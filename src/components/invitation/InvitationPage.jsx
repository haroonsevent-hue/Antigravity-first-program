'use client';

/**
 * InvitationPage — Digital Invitation (cinematic rebuild)
 * ────────────────────────────────────────────────────────
 * One-file rebuild of the invitation experience:
 *   3D sealed envelope → wax-seal break → golden blink reveal →
 *   parallax hero → scratch date reveal → invitation card →
 *   animated timeline → live countdown → location → RSVP.
 *
 * Same props and data shape as before, so the studio preview,
 * /invite/[id] and /invite?id= routes keep working unchanged.
 * Styles live in this file (scoped under .invx) so no other
 * file in the project needs to change.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FONTS_URL, getEventConfig, getThemeConfig } from './theme';
import {
  buildICS,
  copyToClipboard,
  downloadFile,
  formatDate,
  formatTime,
  getCountdown,
  getDirectionsUrl,
  getEventTitle,
  getMapEmbedUrl,
  getWhatsAppShareUrl,
} from './utils';

/* ── small helpers ─────────────────────────────────────────────── */

function useReveal() {
  const ref = useRef(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return undefined;
    const els = root.querySelectorAll('.invx-rv');
    if (typeof IntersectionObserver === 'undefined') {
      els.forEach((el) => el.classList.add('invx-in'));
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('invx-in');
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.18 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return ref;
}

function Particles({ count = 42, burst = false }) {
  const dots = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2;
        return {
          left: burst ? '50%' : `${(i * 37.7) % 100}%`,
          top: burst ? '50%' : `${(i * 53.3) % 100}%`,
          size: 2 + ((i * 7) % 4),
          delay: (i % 12) * 0.35,
          dur: burst ? 1.6 + (i % 5) * 0.22 : 5 + (i % 6),
          dx: burst ? `${Math.cos(angle) * (120 + (i % 7) * 34)}px` : '0px',
          dy: burst ? `${Math.sin(angle) * (120 + (i % 5) * 40)}px` : '-46px',
        };
      }),
    [count, burst]
  );
  return (
    <div className={`invx-particles ${burst ? 'invx-burst' : ''}`} aria-hidden="true">
      {dots.map((d, i) => (
        <span
          key={i}
          style={{
            left: d.left,
            top: d.top,
            width: d.size,
            height: d.size,
            animationDelay: `${d.delay}s`,
            animationDuration: `${d.dur}s`,
            '--dx': d.dx,
            '--dy': d.dy,
          }}
        />
      ))}
    </div>
  );
}

/* ── scratch-to-reveal date ────────────────────────────────────── */

function ScratchDate({ data }) {
  const canvasRef = useRef(null);
  const [revealed, setRevealed] = useState(false);
  const d = formatDate(data.eventDate);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const ctx = canvas.getContext('2d');
    const { width, height } = canvas;
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#b08a3e');
    grad.addColorStop(0.5, '#e5ca8e');
    grad.addColorStop(1, '#8a6b2f');
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = 'rgba(60,44,10,0.85)';
    ctx.font = '600 13px Cinzel, serif';
    ctx.textAlign = 'center';
    ctx.fillText('S C R A T C H   T O   R E V E A L', width / 2, height / 2 + 4);
  }, [revealed]);

  const scratch = (e) => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const rect = canvas.getBoundingClientRect();
    const point = e.touches ? e.touches[0] : e;
    const x = ((point.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((point.clientY - rect.top) / rect.height) * canvas.height;
    const ctx = canvas.getContext('2d');
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 34, 0, Math.PI * 2);
    ctx.fill();
    // check cleared area
    const img = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let clear = 0;
    for (let i = 3; i < img.length; i += 64) if (img[i] === 0) clear += 1;
    if (clear / (img.length / 64) > 0.42) setRevealed(true);
  };

  return (
    <section className="invx-section invx-rv">
      <p className="invx-kicker">Save the Date</p>
      <div className="invx-scratch-wrap">
        <div className="invx-date-big">
          <span className="invx-date-weekday">{d.weekday}</span>
          <span className="invx-date-day">{d.day}</span>
          <span className="invx-date-month">
            {d.month} {d.year}
          </span>
          {data.eventTime ? (
            <span className="invx-date-time">{formatTime(data.eventTime)}</span>
          ) : null}
        </div>
        {!revealed && (
          <canvas
            ref={canvasRef}
            className="invx-scratch"
            width={640}
            height={360}
            onMouseMove={(e) => e.buttons && scratch(e)}
            onMouseDown={scratch}
            onTouchMove={scratch}
            onTouchStart={scratch}
          />
        )}
      </div>
      {!revealed && (
        <button type="button" className="invx-text-btn" onClick={() => setRevealed(true)}>
          Tap to reveal instead
        </button>
      )}
    </section>
  );
}

/* ── countdown ─────────────────────────────────────────────────── */

function Countdown({ data }) {
  const [left, setLeft] = useState(() => getCountdown(data.eventDate, data.eventTime));
  useEffect(() => {
    const t = setInterval(
      () => setLeft(getCountdown(data.eventDate, data.eventTime)),
      1000
    );
    return () => clearInterval(t);
  }, [data.eventDate, data.eventTime]);

  if (!data.eventDate) return null;
  const cells = [
    ['Days', left.days],
    ['Hours', left.hours],
    ['Minutes', left.minutes],
    ['Seconds', left.seconds],
  ];
  return (
    <section className="invx-section invx-rv">
      <p className="invx-kicker">{left.passed ? 'The celebration has begun' : 'Counting down to forever'}</p>
      <div className="invx-count">
        {cells.map(([label, value]) => (
          <div className="invx-count-cell" key={label}>
            <span className="invx-count-num" key={value}>
              {String(value).padStart(2, '0')}
            </span>
            <span className="invx-count-label">{label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ── main page ─────────────────────────────────────────────────── */

export default function InvitationPage({
  inviteId,
  serverData,
  photoUrl,
  previewMode = false,
  revealKey = 0,
}) {
  const [data, setData] = useState(serverData);
  const [stage, setStage] = useState('sealed'); // sealed → opening → flash → open
  const [flashKey, setFlashKey] = useState(0);
  const [musicOn, setMusicOn] = useState(false);
  const [copied, setCopied] = useState(false);
  const [rsvpDone, setRsvpDone] = useState(false);
  const [rsvpOpen, setRsvpOpen] = useState(false);
  const [rsvpForm, setRsvpForm] = useState({ name: '', attending: 'yes', guests: 1 });
  const audioRef = useRef(null);
  const envelopeRef = useRef(null);
  const revealRef = useReveal();

  useEffect(() => {
    if (previewMode && serverData) setData(serverData);
  }, [previewMode, serverData]);

  useEffect(() => {
    if (previewMode && revealKey > 0) setStage('sealed');
  }, [previewMode, revealKey]);

  useEffect(() => {
    if (!previewMode && !data && inviteId) {
      try {
        const stored = localStorage.getItem(`invitation_${inviteId}`);
        if (stored) setData(JSON.parse(stored));
      } catch {
        /* ignore */
      }
    }
  }, [data, inviteId, previewMode]);

  useEffect(() => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = FONTS_URL;
    document.head.appendChild(link);
    return () => {
      if (document.head.contains(link)) document.head.removeChild(link);
    };
  }, []);

  useEffect(() => {
    if (photoUrl && data && !data.photoUrl) {
      setData((prev) => ({ ...prev, photoUrl }));
    }
  }, [photoUrl, data]);

  /* gentle ambient chords, started only from a user tap */
  const toggleMusic = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.ctx.close().catch(() => {});
      audioRef.current = null;
      setMusicOn(false);
      return;
    }
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      const ctx = new Ctx();
      const gain = ctx.createGain();
      gain.gain.value = 0.05;
      gain.connect(ctx.destination);
      const notes = [261.63, 329.63, 392.0, 523.25];
      const oscs = notes.map((f, i) => {
        const o = ctx.createOscillator();
        o.type = 'sine';
        o.frequency.value = f;
        const g = ctx.createGain();
        g.gain.value = 0.25 / (i + 1);
        o.connect(g);
        g.connect(gain);
        o.start();
        return o;
      });
      audioRef.current = { ctx, oscs };
      setMusicOn(true);
    } catch {
      /* audio unavailable */
    }
  }, []);

  useEffect(
    () => () => {
      if (audioRef.current) audioRef.current.ctx.close().catch(() => {});
    },
    []
  );

  const openEnvelope = () => {
    if (stage !== 'sealed') return;
    setStage('opening');
    if (!previewMode && data?.musicEnabled !== false && !musicOn) toggleMusic();
    setTimeout(() => setStage('flash'), 1450);
    setTimeout(() => {
      setStage('open');
      setFlashKey((k) => k + 1);
      window.scrollTo({ top: 0 });
    }, 2050);
  };

  const replay = () => {
    setStage('sealed');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const tilt = (e) => {
    const el = envelopeRef.current;
    if (!el || stage !== 'sealed') return;
    const rect = el.getBoundingClientRect();
    const point = e.touches ? e.touches[0] : e;
    const rx = ((point.clientY - rect.top) / rect.height - 0.5) * -14;
    const ry = ((point.clientX - rect.left) / rect.width - 0.5) * 16;
    el.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
  };

  if (!data) {
    return (
      <div className="invx invx-notfound">
        <style>{INVX_CSS}</style>
        <h1>Invitation Not Found</h1>
        <p>This invitation may have been removed or the link is incorrect.</p>
        <a href="/create-invitation">Create Your Own Invitation</a>
      </div>
    );
  }

  const theme = getThemeConfig(data.theme, data.eventType);
  const cfg = getEventConfig(data.eventType);
  const first = data.groomName?.trim() || 'Partner 1';
  const second = data.brideName?.trim() || 'Partner 2';
  const names = cfg.isCouple ? `${first} & ${second}` : first;
  const photo = data.photoUrl || data.photoPreview;
  const venueLine = [data.venueName, data.hallName, data.city].filter(Boolean).join(' · ');
  const address = data.venueAddress || venueLine;
  const d = formatDate(data.eventDate);
  const timeline =
    data.timeline && data.timeline.length ? data.timeline : cfg.defaultTimeline;

  const addToCalendar = () => {
    if (!data.eventDate) return;
    const ics = buildICS({
      title: getEventTitle(data),
      description: cfg.heading,
      location: address,
      startDate: `${data.eventDate}T${data.eventTime || '10:00'}`,
    });
    downloadFile(ics, 'invitation.ics');
  };

  const share = async () => {
    const url = typeof window !== 'undefined' ? window.location.href : '';
    const text = `You are invited to ${getEventTitle(data)}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: getEventTitle(data), text, url });
        return;
      } catch {
        /* fall through to copy */
      }
    }
    await copyToClipboard(`${text}\n${url}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div
      ref={revealRef}
      className={`invx ${theme.isDark ? 'invx-dark' : ''}`}
      style={{ ...theme.vars, minHeight: previewMode ? '100%' : '100vh' }}
    >
      <style>{INVX_CSS}</style>
      <Particles count={36} />

      {flashKey > 0 && <div key={flashKey} className="invx-flash" aria-hidden="true" />}

      {/* ── sealed envelope ── */}
      {stage !== 'open' && (
        <div className={`invx-envelope-screen invx-stage-${stage}`}>
          <p className="invx-envelope-kicker">{cfg.heroKicker}</p>
          <div
            ref={envelopeRef}
            className="invx-envelope"
            onMouseMove={tilt}
            onTouchMove={tilt}
            onMouseLeave={() => {
              if (envelopeRef.current) envelopeRef.current.style.transform = '';
            }}
          >
            <div className="invx-env-card">
              <span className="invx-env-card-script">{names}</span>
              <span className="invx-env-card-sub">{cfg.heroSubtitle}</span>
              {data.eventDate && (
                <span className="invx-env-card-date">
                  {d.day} {d.month} {d.year}
                </span>
              )}
            </div>
            <div className="invx-env-body" />
            <svg className="invx-env-floral invx-env-floral-left" viewBox="0 0 120 420" aria-hidden="true">
              {[70, 190, 310].map((y, i) => (
                <g key={y} transform={`translate(${i % 2 ? 58 : 42},${y})`}>
                  {[0, 60, 120, 180, 240, 300].map((a) => (
                    <ellipse key={a} cx="0" cy="-17" rx="13" ry="19" transform={`rotate(${a})`} />
                  ))}
                  <circle r="9" />
                  <path d="M0,26 C-26,52 -30,86 -14,118 M0,26 C24,54 28,88 12,118" fill="none" />
                </g>
              ))}
            </svg>
            <svg className="invx-env-floral invx-env-floral-right" viewBox="0 0 120 420" aria-hidden="true">
              {[70, 190, 310].map((y, i) => (
                <g key={y} transform={`translate(${i % 2 ? 62 : 78},${y})`}>
                  {[0, 60, 120, 180, 240, 300].map((a) => (
                    <ellipse key={a} cx="0" cy="-17" rx="13" ry="19" transform={`rotate(${a})`} />
                  ))}
                  <circle r="9" />
                  <path d="M0,26 C-26,52 -30,86 -14,118 M0,26 C24,54 28,88 12,118" fill="none" />
                </g>
              ))}
            </svg>

            <div className="invx-env-flap" />
            <button
              type="button"
              className="invx-seal"
              onClick={openEnvelope}
              aria-label="Open invitation"
            >
              <span className="invx-seal-letter">{cfg.isCouple ? `${first.charAt(0)}&${second.charAt(0)}` : first.charAt(0)}</span>
            </button>
            {stage === 'flash' && <Particles count={46} burst />}
          </div>
          <p className="invx-tap-hint">
            {stage === 'sealed' ? 'Tap the seal to open' : 'Opening…'}
          </p>
        </div>
      )}

      {/* ── opened invitation ── */}
      {stage === 'open' && (
        <main className="invx-main">
          {/* hero */}
          <section className="invx-hero">
            <div className="invx-hero-frame" aria-hidden="true" />
            <p className="invx-hero-day invx-hero-anim" style={{ animationDelay: '0.05s' }}>
              {cfg.label} Day
            </p>
            {data.eventDate && (
              <p className="invx-hero-numdate invx-hero-anim" style={{ animationDelay: '0.12s' }}>
                {String(new Date(`${data.eventDate}T00:00`).getMonth() + 1).padStart(2, '0')}.
                {String(d.day).padStart(2, '0')}.{String(d.year).slice(-2)}
              </p>
            )}
            {photo && (
              <div className="invx-hero-photo invx-hero-anim" style={{ animationDelay: '0.15s' }}>
                <img src={photo} alt={names} />
              </div>
            )}
            <h1 className="invx-hero-names invx-hero-anim" style={{ animationDelay: '0.25s' }}>
              {cfg.isCouple ? (
                <>
                  {first}
                  <span className="invx-amp">&amp;</span>
                  {second}
                </>
              ) : (
                first
              )}
            </h1>
            {data.milestone && <p className="invx-hero-milestone">{data.milestone}</p>}
            <p className="invx-hero-sub invx-hero-anim" style={{ animationDelay: '0.4s' }}>
              {cfg.heroSubtitle}
            </p>
            {data.eventDate && (
              <p className="invx-hero-date invx-hero-anim" style={{ animationDelay: '0.55s' }}>
                {d.weekday}, {d.day} {d.month} {d.year}
                {data.eventTime ? ` · ${formatTime(data.eventTime)}` : ''}
              </p>
            )}
            {venueLine && <p className="invx-hero-venue">{venueLine}</p>}
            <p className="invx-scroll-text">Scroll down</p>
            <div className="invx-scroll-hint" aria-hidden="true">
              <span />
            </div>
          </section>

          <ScratchDate data={data} />

          {/* invitation card */}
          <section className="invx-section invx-rv">
            <div className="invx-card">
              <p className="invx-card-heading">{cfg.heading}</p>
              <p className="invx-card-names">{names}</p>
              {(data.groomParents || data.brideParents) && (
                <p className="invx-card-parents">
                  {[data.groomParents, data.brideParents].filter(Boolean).join('  ·  ')}
                </p>
              )}
              <div className="invx-ornament" aria-hidden="true">
                <span />
                <i />
                <span />
              </div>
              <p className="invx-card-dear-title">{cfg.dearTitle}</p>
              <p className="invx-card-dear">{cfg.dearBody}</p>
              {data.eventDate && (
                <p className="invx-card-when">
                  {d.weekday}, {d.day} {d.month} {d.year}
                  {data.eventTime ? ` at ${formatTime(data.eventTime)}` : ''}
                </p>
              )}
              {venueLine && <p className="invx-card-where">{venueLine}</p>}
            </div>
          </section>

          {/* quote */}
          {(data.quote || cfg.defaultQuote) && (
            <section className="invx-section invx-rv">
              <p className="invx-quote">{data.quote || cfg.defaultQuote}</p>
            </section>
          )}

          {/* timeline */}
          {timeline && timeline.length > 0 && (
            <section className="invx-section invx-rv">
              <h2 className="invx-section-title">Schedule of Events</h2>
              <div className="invx-timeline">
                {timeline.map((item, i) => (
                  <div
                    className="invx-tl-row invx-rv"
                    key={`${item.time}-${item.title}-${i}`}
                    style={{ transitionDelay: `${i * 0.12}s` }}
                  >
                    <span className="invx-tl-time">{formatTime(item.time) || item.time}</span>
                    <span className="invx-tl-dot" aria-hidden="true" />
                    <span className="invx-tl-title">{item.title}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          <Countdown data={data} />

          {/* location */}
          {address && (
            <section className="invx-section invx-rv">
              <h2 className="invx-section-title">Location</h2>
              {venueLine && <h2 className="invx-venue-name">{venueLine}</h2>}
              {data.venueAddress && <p className="invx-venue-address">{data.venueAddress}</p>}
              <div className="invx-map">
                <iframe
                  title="Venue map"
                  src={getMapEmbedUrl(address)}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
              <a
                className="invx-btn"
                href={getDirectionsUrl(address)}
                target="_blank"
                rel="noreferrer"
              >
                Get Directions
              </a>
            </section>
          )}

          {/* dress code */}
          <section className="invx-section invx-rv">
            <h2 className="invx-section-title">Dress Code</h2>
            <p className="invx-rsvp-text">
              We kindly ask our guests to dress in the colours of the day.
            </p>
            <div className="invx-swatches">
              {(theme.swatch || []).map((c) => (
                <span key={c} className="invx-swatch" style={{ background: c }} />
              ))}
            </div>
            <p className="invx-swatch-name">{theme.name}</p>
          </section>

          {/* rsvp */}
          <section className="invx-section invx-rv">
            <h2 className="invx-section-title">Confirm Your Attendance</h2>
            <p className="invx-rsvp-text">
              To help us prepare for a joyful celebration, kindly confirm your attendance.
            </p>
            {!rsvpOpen && !rsvpDone && (
              <button
                type="button"
                className="invx-btn invx-btn-solid invx-rsvp-open"
                onClick={() => setRsvpOpen(true)}
              >
                RSVP
                <small>Click to open</small>
              </button>
            )}
            {rsvpOpen && !rsvpDone && (
              <form
                className="invx-rsvp-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  try {
                    localStorage.setItem(
                      `rsvp_${inviteId || 'guest'}`,
                      JSON.stringify(rsvpForm)
                    );
                  } catch {
                    /* ignore */
                  }
                  setRsvpDone(true);
                  if (data.rsvpWhatsApp) {
                    const msg = `RSVP for ${getEventTitle(data)}\nName: ${rsvpForm.name}\nAttending: ${
                      rsvpForm.attending === 'yes' ? 'Accepts with pleasure' : 'Declines with regret'
                    }\nGuests: ${rsvpForm.guests}`;
                    window.open(
                      `https://wa.me/${String(data.rsvpWhatsApp).replace(/[^0-9]/g, '')}?text=${encodeURIComponent(msg)}`,
                      '_blank'
                    );
                  }
                }}
              >
                <label>
                  Your name
                  <input
                    required
                    value={rsvpForm.name}
                    onChange={(e) => setRsvpForm({ ...rsvpForm, name: e.target.value })}
                    placeholder="Full name"
                  />
                </label>
                <fieldset>
                  <legend>Will you be attending?</legend>
                  <label className="invx-radio">
                    <input
                      type="radio"
                      name="attending"
                      checked={rsvpForm.attending === 'yes'}
                      onChange={() => setRsvpForm({ ...rsvpForm, attending: 'yes' })}
                    />
                    Accepts with pleasure
                  </label>
                  <label className="invx-radio">
                    <input
                      type="radio"
                      name="attending"
                      checked={rsvpForm.attending === 'no'}
                      onChange={() => setRsvpForm({ ...rsvpForm, attending: 'no' })}
                    />
                    Declines with regret
                  </label>
                </fieldset>
                <label>
                  Number of guests attending
                  <input
                    type="number"
                    min="0"
                    max="20"
                    value={rsvpForm.guests}
                    onChange={(e) =>
                      setRsvpForm({ ...rsvpForm, guests: e.target.value })
                    }
                  />
                </label>
                <button type="submit" className="invx-btn invx-btn-solid">
                  Submit
                </button>
                {data.rsvpPhone && (
                  <a
                    className="invx-text-btn"
                    href={`tel:${String(data.rsvpPhone).replace(/[^0-9+]/g, '')}`}
                  >
                    Or call to RSVP
                  </a>
                )}
              </form>
            )}
            {rsvpDone && (
              <div className="invx-rsvp-thanks">
                <Particles count={30} burst />
                <p>Thank you{rsvpForm.name ? `, ${rsvpForm.name}` : ''}! Hope to see you there.</p>
              </div>
            )}
          </section>

          {/* actions */}
          <section className="invx-section invx-rv">
            <div className="invx-btn-row">
              {data.eventDate && (
                <button type="button" className="invx-btn" onClick={addToCalendar}>
                  Add to Calendar
                </button>
              )}
              {!previewMode && (
                <button type="button" className="invx-btn" onClick={share}>
                  {copied ? 'Link Copied' : 'Share Invitation'}
                </button>
              )}
              {!previewMode && (
                <a
                  className="invx-btn"
                  href={getWhatsAppShareUrl(
                    `You are invited to ${getEventTitle(data)}`,
                    typeof window !== 'undefined' ? window.location.href : ''
                  )}
                  target="_blank"
                  rel="noreferrer"
                >
                  Share on WhatsApp
                </a>
              )}
            </div>
            {!previewMode && (
              <button type="button" className="invx-text-btn" onClick={replay}>
                Replay the opening
              </button>
            )}
          </section>

          <footer className="invx-footer">
            <p className="invx-footer-names">{names}</p>
            <p>Hope to see you there!</p>
          </footer>
        </main>
      )}

      {/* floating music */}
      {!previewMode && stage === 'open' && data.musicEnabled !== false && (
        <button
          type="button"
          className={`invx-music ${musicOn ? 'invx-music-on' : ''}`}
          onClick={toggleMusic}
          aria-label={musicOn ? 'Pause music' : 'Play music'}
        >
          ♪
        </button>
      )}
    </div>
  );
}

/* ── styles (scoped, one-file) ─────────────────────────────────── */

const INVX_CSS = `
.invx{position:relative;background:var(--inv-bg,#fffef9);color:var(--inv-text,#3c3527);font-family:'Cormorant Garamond',Georgia,serif;overflow-x:hidden}
.invx *,.invx *::before,.invx *::after{box-sizing:border-box}
.invx-notfound{min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:40px;gap:14px}
.invx-notfound h1{font-family:Cinzel,serif;color:var(--inv-gold,#c5a059);letter-spacing:.12em}
.invx-notfound a{color:var(--inv-gold,#c5a059);font-family:Cinzel,serif;font-size:12px;letter-spacing:.2em}
.invx-particles{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1}
.invx-particles span{position:absolute;border-radius:50%;background:radial-gradient(circle,var(--inv-gold-light,#e5ca8e),transparent 70%);opacity:0;animation:invx-float linear infinite}
.invx-burst{overflow:visible}
.invx-burst span{animation-name:invx-burst;animation-timing-function:cubic-bezier(.16,1,.3,1);animation-iteration-count:1}
@keyframes invx-float{0%{transform:translateY(12px);opacity:0}25%{opacity:.85}70%{opacity:.5}100%{transform:translate(var(--dx),var(--dy));opacity:0}}
@keyframes invx-burst{0%{transform:translate(0,0) scale(1);opacity:1}100%{transform:translate(var(--dx),var(--dy)) scale(.2);opacity:0}}
.invx-flash{position:fixed;inset:0;z-index:60;pointer-events:none;background:radial-gradient(circle at 50% 45%,rgba(255,246,214,.98),rgba(229,202,142,.75) 42%,transparent 72%);animation:invx-flash 1.05s ease-out forwards}
@keyframes invx-flash{0%{opacity:0}18%{opacity:1}100%{opacity:0}}
.invx-envelope-screen{position:relative;z-index:2;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:34px;padding:32px 20px;background:radial-gradient(ellipse at 50% 38%,var(--inv-bg-alt,#f7f2e7),var(--inv-bg,#fffef9) 70%)}
.invx-envelope-kicker,.invx-kicker{font-family:Cinzel,serif;font-size:11px;letter-spacing:.34em;text-transform:uppercase;color:var(--inv-gold,#c5a059);text-align:center;margin:0}
.invx-envelope{position:relative;width:min(560px,92vw);aspect-ratio:1.55;perspective:1100px;transform-style:preserve-3d;transition:transform .35s ease;filter:drop-shadow(0 34px 54px rgba(90,68,25,.28))}
.invx-env-body{position:absolute;inset:0;border-radius:14px;background:linear-gradient(160deg,var(--inv-envelope-bg,#f5efe0),var(--inv-envelope-flap,#ede5d3));border:1px solid var(--inv-border,rgba(197,160,89,.35));z-index:2}
.invx-env-body::before,.invx-env-body::after{content:'';position:absolute;inset:0;border-radius:14px;background:linear-gradient(to top right,transparent 49.6%,var(--inv-border,rgba(197,160,89,.35)) 50%,transparent 50.4%),linear-gradient(to top left,transparent 49.6%,var(--inv-border,rgba(197,160,89,.35)) 50%,transparent 50.4%);opacity:.55}
.invx-env-flap{position:absolute;left:0;right:0;top:0;height:52%;z-index:4;background:linear-gradient(180deg,var(--inv-envelope-flap,#ede5d3),var(--inv-envelope-bg,#f5efe0));clip-path:polygon(0 0,100% 0,50% 100%);transform-origin:top center;transition:transform 1s cubic-bezier(.6,0,.2,1);border-radius:14px 14px 0 0}
.invx-env-card{position:absolute;left:5%;right:5%;top:6%;bottom:8%;z-index:3;background:var(--inv-card-bg,#fff);border:1px solid var(--inv-border,rgba(197,160,89,.35));border-radius:10px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;text-align:center;padding:20px;transition:transform 1.25s cubic-bezier(.16,1,.3,1) .35s;box-shadow:0 18px 40px rgba(90,68,25,.18)}
.invx-env-card-script{font-family:'Great Vibes',cursive;font-size:clamp(34px,8vw,54px);color:var(--inv-gold-dark,#8a6b2f);line-height:1.15}
.invx-env-card-sub{font-family:Cinzel,serif;font-size:11px;letter-spacing:.3em;text-transform:uppercase;color:var(--inv-text-light,#7a6f5d)}
.invx-env-card-date{font-size:19px;color:var(--inv-text,#3c3527)}
.invx-seal{position:absolute;left:50%;top:50%;z-index:5;width:86px;height:86px;margin:-43px 0 0 -43px;border:none;border-radius:50%;cursor:pointer;background:radial-gradient(circle at 34% 30%,var(--inv-gold-light,#e5ca8e),var(--inv-seal-bg,#f6f3ec) 55%,var(--inv-gold,#c5a059));box-shadow:0 12px 28px rgba(90,68,25,.35),inset 0 0 0 3px rgba(255,255,255,.35);display:flex;align-items:center;justify-content:center;animation:invx-pulse 2.2s ease-in-out infinite;transition:transform .6s ease,opacity .6s ease}
.invx-seal-letter{font-family:'Great Vibes',cursive;font-size:40px;color:var(--inv-gold-dark,#8a6b2f)}
@keyframes invx-pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.07)}}
.invx-stage-opening .invx-env-flap,.invx-stage-flash .invx-env-flap{transform:rotateX(178deg);z-index:1}
.invx-stage-opening .invx-env-card,.invx-stage-flash .invx-env-card{transform:translateY(-46%) scale(1.04);z-index:6}
.invx-stage-opening .invx-seal,.invx-stage-flash .invx-seal{transform:scale(1.7) rotate(24deg);opacity:0;animation:none}
.invx-tap-hint{font-family:Cinzel,serif;font-size:11px;letter-spacing:.3em;text-transform:uppercase;color:var(--inv-text-light,#7a6f5d);margin:0;animation:invx-blink 1.8s ease-in-out infinite}
@keyframes invx-blink{0%,100%{opacity:.45}50%{opacity:1}}
.invx-main{position:relative;z-index:2}
.invx-hero{position:relative;min-height:100svh;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:72px 22px 88px;background:radial-gradient(ellipse at 50% 30%,var(--inv-bg-alt,#f7f2e7),transparent 72%)}
.invx-hero-frame{position:absolute;inset:16px;border:1px solid var(--inv-border,rgba(197,160,89,.35));border-radius:220px 220px 18px 18px;pointer-events:none}
.invx-hero-frame::after{content:'';position:absolute;inset:7px;border:1px solid var(--inv-border,rgba(197,160,89,.35));border-radius:212px 212px 14px 14px;opacity:.6}
.invx-hero-anim{opacity:0;animation:invx-rise 1s cubic-bezier(.16,1,.3,1) forwards}
@keyframes invx-rise{from{opacity:0;transform:translateY(30px)}to{opacity:1;transform:none}}
.invx-hero-photo{width:min(300px,72vw);aspect-ratio:.78;margin:26px 0 8px;border-radius:160px 160px 14px 14px;overflow:hidden;border:1px solid var(--inv-gold,#c5a059);box-shadow:0 26px 52px rgba(90,68,25,.25)}
.invx-hero-photo img{width:100%;height:100%;object-fit:cover;display:block}
.invx-hero-names{font-family:'Great Vibes',cursive;font-weight:400;font-size:clamp(52px,13vw,104px);line-height:1.12;margin:18px 0 4px;color:var(--inv-text,#3c3527)}
.invx-amp{display:block;font-size:.52em;color:var(--inv-gold,#c5a059);line-height:1}
.invx-hero-milestone{font-family:Cinzel,serif;letter-spacing:.24em;text-transform:uppercase;font-size:12px;color:var(--inv-gold-dark,#8a6b2f)}
.invx-hero-sub{font-family:Cinzel,serif;font-size:clamp(13px,3.4vw,17px);letter-spacing:.42em;text-transform:uppercase;color:var(--inv-gold-dark,#8a6b2f);margin:14px 0 0}
.invx-hero-date{font-size:clamp(20px,5vw,27px);margin:20px 0 0}
.invx-hero-venue{font-size:19px;color:var(--inv-text-light,#7a6f5d);margin:8px 0 0}
.invx-scroll-hint{position:absolute;bottom:30px;left:50%;width:24px;height:40px;margin-left:-12px;border:1px solid var(--inv-gold,#c5a059);border-radius:14px}
.invx-scroll-hint span{position:absolute;left:50%;top:8px;width:5px;height:5px;margin-left:-2.5px;border-radius:50%;background:var(--inv-gold,#c5a059);animation:invx-scroll 1.9s ease-in-out infinite}
@keyframes invx-scroll{0%{transform:translateY(0);opacity:1}70%{transform:translateY(17px);opacity:0}100%{opacity:0}}
.invx-section{position:relative;max-width:760px;margin:0 auto;padding:64px 22px;text-align:center}
.invx-rv{opacity:0;transform:translateY(34px);transition:opacity .9s ease,transform .9s cubic-bezier(.16,1,.3,1)}
.invx-rv.invx-in{opacity:1;transform:none}
.invx-scratch-wrap{position:relative;max-width:520px;margin:28px auto 6px;border-radius:18px;overflow:hidden;border:1px solid var(--inv-border,rgba(197,160,89,.35));background:var(--inv-card-bg,#fff);box-shadow:0 22px 46px rgba(90,68,25,.16)}
.invx-date-big{display:flex;flex-direction:column;align-items:center;gap:2px;padding:38px 18px}
.invx-date-weekday{font-family:Cinzel,serif;letter-spacing:.34em;text-transform:uppercase;font-size:12px;color:var(--inv-gold,#c5a059)}
.invx-date-day{font-family:'Playfair Display',serif;font-size:clamp(72px,18vw,112px);line-height:1;color:var(--inv-text,#3c3527)}
.invx-date-month{font-family:'Great Vibes',cursive;font-size:clamp(32px,8vw,44px);color:var(--inv-gold-dark,#8a6b2f)}
.invx-date-time{font-size:20px;color:var(--inv-text-light,#7a6f5d)}
.invx-scratch{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:pointer}
.invx-text-btn{margin-top:18px;background:none;border:none;cursor:pointer;font-family:Cinzel,serif;font-size:11px;letter-spacing:.26em;text-transform:uppercase;color:var(--inv-gold-dark,#8a6b2f);text-decoration:underline;text-underline-offset:5px}
.invx-card{background:var(--inv-card-bg,#fff);border:1px solid var(--inv-border,rgba(197,160,89,.35));border-radius:200px 200px 20px 20px;padding:76px 30px 54px;box-shadow:0 26px 54px rgba(90,68,25,.15)}
.invx-card-heading{font-size:21px;font-style:italic;color:var(--inv-text-light,#7a6f5d);margin:0}
.invx-card-names{font-family:'Great Vibes',cursive;font-size:clamp(42px,10vw,66px);line-height:1.2;margin:16px 0 6px;color:var(--inv-text,#3c3527)}
.invx-card-parents{font-size:18px;color:var(--inv-text-light,#7a6f5d);margin:0}
.invx-ornament{display:flex;align-items:center;gap:12px;max-width:280px;margin:28px auto}
.invx-ornament span{flex:1;height:1px;background:var(--inv-gold,#c5a059);opacity:.65}
.invx-ornament i{width:9px;height:9px;background:var(--inv-gold,#c5a059);transform:rotate(45deg)}
.invx-card-dear-title{font-family:Cinzel,serif;letter-spacing:.24em;text-transform:uppercase;font-size:12px;color:var(--inv-gold-dark,#8a6b2f)}
.invx-card-dear{font-size:21px;line-height:1.55;max-width:520px;margin:14px auto 0}
.invx-card-when{font-family:'Playfair Display',serif;font-size:23px;margin:30px 0 0}
.invx-card-where{font-size:19px;color:var(--inv-text-light,#7a6f5d);margin:6px 0 0}
.invx-quote{font-size:clamp(23px,5.6vw,31px);font-style:italic;line-height:1.5;max-width:620px;margin:0 auto;color:var(--inv-text,#3c3527)}
.invx-timeline{position:relative;max-width:520px;margin:38px auto 0;text-align:left}
.invx-timeline::before{content:'';position:absolute;left:50%;top:0;bottom:0;width:1px;background:linear-gradient(var(--inv-gold,#c5a059),transparent)}
.invx-tl-row{display:grid;grid-template-columns:1fr 28px 1fr;align-items:center;gap:10px;padding:17px 0}
.invx-tl-time{text-align:right;font-family:Cinzel,serif;font-size:13px;letter-spacing:.12em;color:var(--inv-gold-dark,#8a6b2f)}
.invx-tl-dot{justify-self:center;width:13px;height:13px;border-radius:50%;background:var(--inv-bg,#fffef9);border:2px solid var(--inv-gold,#c5a059);box-shadow:0 0 0 5px var(--inv-gold-glow,rgba(197,160,89,.32));z-index:1}
.invx-tl-title{font-size:21px}
.invx-count{display:flex;justify-content:center;gap:12px;margin-top:32px;flex-wrap:wrap}
.invx-count-cell{min-width:76px;padding:18px 10px 13px;border-radius:16px;background:var(--inv-card-bg,#fff);border:1px solid var(--inv-border,rgba(197,160,89,.35));box-shadow:0 16px 34px rgba(90,68,25,.13);display:flex;flex-direction:column;gap:3px}
.invx-count-num{font-family:'Playfair Display',serif;font-size:40px;line-height:1;animation:invx-tick .45s ease}
@keyframes invx-tick{from{transform:translateY(-7px);opacity:.25}to{transform:none;opacity:1}}
.invx-count-label{font-family:Cinzel,serif;font-size:10px;letter-spacing:.26em;text-transform:uppercase;color:var(--inv-text-light,#7a6f5d)}
.invx-venue-name{font-family:'Playfair Display',serif;font-weight:500;font-size:clamp(27px,6.4vw,38px);margin:18px 0 6px}
.invx-venue-address{font-size:19px;color:var(--inv-text-light,#7a6f5d);margin:0 0 24px}
.invx-map{border-radius:20px;overflow:hidden;border:1px solid var(--inv-border,rgba(197,160,89,.35));box-shadow:0 22px 46px rgba(90,68,25,.16);margin-bottom:26px}
.invx-map iframe{width:100%;height:320px;border:0;display:block}
.invx-btn{display:inline-block;padding:14px 28px;border-radius:999px;border:1px solid var(--inv-gold,#c5a059);background:transparent;color:var(--inv-gold-dark,#8a6b2f);font-family:Cinzel,serif;font-size:11px;letter-spacing:.24em;text-transform:uppercase;text-decoration:none;cursor:pointer;transition:transform .25s ease,background .25s ease,color .25s ease}
.invx-btn:hover{transform:translateY(-2px);background:var(--inv-gold,#c5a059);color:#fff}
.invx-btn-solid{background:var(--inv-gold,#c5a059);color:#fff}
.invx-btn-row{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}
.invx-rsvp-text{font-size:21px;margin:18px 0 26px}
.invx-rsvp-thanks{position:relative;margin-top:28px;font-size:21px;font-style:italic;color:var(--inv-gold-dark,#8a6b2f)}
.invx-footer{position:relative;z-index:2;text-align:center;padding:56px 22px 84px;border-top:1px solid var(--inv-border,rgba(197,160,89,.35))}
.invx-footer-names{font-family:'Great Vibes',cursive;font-size:44px;margin:0 0 8px;color:var(--inv-gold-dark,#8a6b2f)}
.invx-footer p{font-size:18px;color:var(--inv-text-light,#7a6f5d);margin:0}
.invx-music{position:fixed;right:18px;bottom:18px;z-index:50;width:54px;height:54px;border-radius:50%;border:1px solid var(--inv-gold,#c5a059);background:var(--inv-card-bg,#fff);color:var(--inv-gold-dark,#8a6b2f);font-size:23px;cursor:pointer;box-shadow:0 14px 30px rgba(90,68,25,.25)}
.invx-music-on{animation:invx-spin 3.4s linear infinite;background:var(--inv-gold,#c5a059);color:#fff}
@keyframes invx-spin{to{transform:rotate(360deg)}}
@media (max-width:560px){.invx-section{padding:50px 18px}.invx-card{padding:64px 22px 46px}.invx-count-cell{min-width:66px}.invx-tl-title{font-size:19px}}

/* reference-style pass: burgundy envelope, editorial serif hero */
.invx-envelope-screen{background:radial-gradient(ellipse at 50% 32%,#7a2230,#4a1019 62%,#320a11);color:#f7ead9}
.invx-envelope-kicker{color:#e5ca8e}
.invx-env-body{background:linear-gradient(160deg,#6d1a28,#4a1019);border-color:rgba(229,202,142,.45)}
.invx-env-flap{background:linear-gradient(180deg,#7d2233,#571423)}
.invx-env-card{background:#fdf8ef}
.invx-seal{background:radial-gradient(circle at 34% 30%,#f3dc8b,#c5a059 58%,#8a6b2f)}
.invx-seal-letter{color:#4a1019}
.invx-tap-hint{color:#e5ca8e}
.invx-hero{background:linear-gradient(180deg,#fdf8ef,var(--inv-bg,#fffef9) 78%)}
.invx-hero-day{font-family:'Playfair Display',serif;font-size:clamp(24px,6vw,34px);margin:0;color:var(--inv-text,#3c3527)}
.invx-hero-numdate{font-family:'Playfair Display',serif;font-size:clamp(30px,8vw,46px);letter-spacing:.08em;margin:6px 0 0;color:var(--inv-gold-dark,#8a6b2f)}
.invx-hero-names{font-family:'Playfair Display',serif;font-size:clamp(46px,12vw,88px);letter-spacing:.01em}
.invx-amp{font-family:'Great Vibes',cursive}
.invx-scroll-text{position:absolute;bottom:82px;left:50%;transform:translateX(-50%);font-family:Cinzel,serif;font-size:10px;letter-spacing:.34em;text-transform:uppercase;color:var(--inv-text-light,#7a6f5d);margin:0}
.invx-section-title{font-family:'Playfair Display',serif;font-weight:500;font-size:clamp(30px,7.4vw,42px);margin:0 0 8px;color:var(--inv-text,#3c3527)}
.invx-count{gap:0}
.invx-count-cell{background:transparent;border:none;box-shadow:none;min-width:82px;position:relative}
.invx-count-cell:not(:last-child)::after{content:':';position:absolute;right:-7px;top:14px;font-family:'Playfair Display',serif;font-size:34px;color:var(--inv-gold,#c5a059)}
.invx-count-num{font-size:clamp(38px,10vw,56px)}
.invx-swatches{display:flex;gap:16px;justify-content:center;margin:26px 0 14px}
.invx-swatch{width:52px;height:52px;border-radius:50%;border:2px solid #fff;box-shadow:0 10px 24px rgba(90,68,25,.25),0 0 0 1px var(--inv-border,rgba(197,160,89,.35))}
.invx-swatch-name{font-family:Cinzel,serif;font-size:11px;letter-spacing:.28em;text-transform:uppercase;color:var(--inv-text-light,#7a6f5d)}
.invx-rsvp-open{display:inline-flex;flex-direction:column;align-items:center;gap:3px;padding:18px 54px;font-size:15px}
.invx-rsvp-open small{font-size:9px;letter-spacing:.3em;opacity:.85}
.invx-rsvp-form{max-width:460px;margin:28px auto 0;text-align:left;display:flex;flex-direction:column;gap:18px;background:var(--inv-card-bg,#fff);border:1px solid var(--inv-border,rgba(197,160,89,.35));border-radius:22px;padding:30px 26px;box-shadow:0 24px 50px rgba(90,68,25,.15);animation:invx-rise .7s cubic-bezier(.16,1,.3,1)}
.invx-rsvp-form label,.invx-rsvp-form legend{font-family:Cinzel,serif;font-size:11px;letter-spacing:.22em;text-transform:uppercase;color:var(--inv-gold-dark,#8a6b2f)}
.invx-rsvp-form input[type=text],.invx-rsvp-form input:not([type=radio]){display:block;width:100%;margin-top:9px;padding:13px 15px;border:1px solid var(--inv-border,rgba(197,160,89,.35));border-radius:12px;background:var(--inv-bg,#fffef9);color:var(--inv-text,#3c3527);font-family:'Cormorant Garamond',serif;font-size:19px}
.invx-rsvp-form fieldset{border:none;margin:0;padding:0;display:flex;flex-direction:column;gap:11px}
.invx-radio{display:flex;align-items:center;gap:10px;font-family:'Cormorant Garamond',serif !important;font-size:19px !important;letter-spacing:0 !important;text-transform:none !important;color:var(--inv-text,#3c3527) !important;cursor:pointer}
.invx-radio input{accent-color:var(--inv-gold,#c5a059);width:18px;height:18px}


/* reel-match v2: full-screen portrait envelope, gold floral, cream seal */
.invx-envelope-screen{padding:0;gap:0;min-height:100svh;background:#320a11}
.invx-envelope-kicker{position:absolute;top:34px;left:0;right:0;z-index:8;text-shadow:0 2px 14px rgba(0,0,0,.5)}
.invx-envelope{width:100%;height:100svh;min-height:560px;aspect-ratio:auto;filter:none}
.invx-env-body{border-radius:0;border:none;background:radial-gradient(ellipse at 50% 42%,#6d1a28,#4a1019 58%,#2e0810)}
.invx-env-body::before{background:linear-gradient(to bottom right,transparent 49.7%,rgba(243,220,139,.75) 50%,transparent 50.3%),linear-gradient(to bottom left,transparent 49.7%,rgba(243,220,139,.75) 50%,transparent 50.3%);opacity:.9}
.invx-env-body::after{background:linear-gradient(to top right,transparent 49.7%,rgba(243,220,139,.55) 50%,transparent 50.3%),linear-gradient(to top left,transparent 49.7%,rgba(243,220,139,.55) 50%,transparent 50.3%);opacity:.9}
.invx-env-flap{height:50%;border-radius:0;background:linear-gradient(180deg,#571423,#6d1a28)}
.invx-env-floral{position:absolute;top:12%;height:76%;width:118px;z-index:3;pointer-events:none;opacity:.92;filter:drop-shadow(0 3px 5px rgba(0,0,0,.45))}
.invx-env-floral-left{left:2%}
.invx-env-floral-right{right:2%}
.invx-env-floral ellipse{fill:rgba(197,140,62,.34);stroke:#d9a856;stroke-width:1.4}
.invx-env-floral circle{fill:#a8742f;stroke:#e5ca8e;stroke-width:1.2}
.invx-env-floral path{stroke:#c58c3e;stroke-width:2}
.invx-env-card{left:7%;right:7%;top:9%;bottom:12%}
.invx-seal{width:112px;height:112px;margin:-56px 0 0 -56px;border-radius:46% 54% 52% 48%/54% 46% 54% 46%;background:radial-gradient(circle at 36% 30%,#fffaf0,#f3e3d3 58%,#dfc3ab);box-shadow:0 16px 34px rgba(0,0,0,.45),inset 0 0 0 3px rgba(168,116,47,.28),inset 0 -8px 16px rgba(168,116,47,.25)}
.invx-seal-letter{font-size:34px;color:#8a5a2b}
.invx-tap-hint{position:absolute;bottom:34px;left:0;right:0;z-index:8;text-shadow:0 2px 12px rgba(0,0,0,.6)}
.invx-stage-opening .invx-env-floral,.invx-stage-flash .invx-env-floral{opacity:0;transition:opacity .7s ease}
@media (max-width:560px){.invx-env-floral{width:86px}.invx-seal{width:98px;height:98px;margin:-49px 0 0 -49px}}

@media (prefers-reduced-motion:reduce){.invx *{animation-duration:.01ms !important;animation-iteration-count:1 !important;transition-duration:.01ms !important}.invx-rv,.invx-hero-anim{opacity:1;transform:none}}
`;
