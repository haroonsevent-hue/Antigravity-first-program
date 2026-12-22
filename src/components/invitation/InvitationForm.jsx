'use client';

/**
 * InvitationForm
 * ──────────────
 * Interactive Digital Invitation Studio with event-aware fields,
 * theme swatches, and a real-time split-screen Live Preview.
 */

import { useState, useCallback, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  EVENT_TYPES,
  THEMES,
  TIMELINE_ICONS,
  FONTS_URL,
  getEventConfig,
} from './theme';
import { validateInvitation, generateId, getMapEmbedUrl } from './utils';
import InvitationPage from './InvitationPage';
import './invitation.css';

const DEFAULT_EVENT = EVENT_TYPES[0];

const INITIAL_STATE = {
  eventType: DEFAULT_EVENT.value,
  theme: DEFAULT_EVENT.defaultTheme,
  groomName: '',
  brideName: '',
  milestone: '',
  groomParents: '',
  brideParents: '',
  eventDate: '',
  eventTime: '',
  timeline: DEFAULT_EVENT.defaultTimeline.map((t) => ({ ...t })),
  venueName: '',
  hallName: '',
  city: '',
  venueAddress: '',
  quote: DEFAULT_EVENT.defaultQuote,
  photoFile: null,
  photoPreview: null,
  musicEnabled: true,
  rsvpPhone: '',
  rsvpWhatsApp: '',
};

export default function InvitationForm() {
  const [form, setForm] = useState(INITIAL_STATE);
  const [quoteDirty, setQuoteDirty] = useState(false);
  const [timelineDirty, setTimelineDirty] = useState(false);
  const [themeDirty, setThemeDirty] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [mobileTab, setMobileTab] = useState('edit'); // 'edit' | 'preview'
  const [revealKey, setRevealKey] = useState(0);

  useEffect(() => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = FONTS_URL;
    document.head.appendChild(link);
    return () => {
      if (document.head.contains(link)) document.head.removeChild(link);
    };
  }, []);

  const eventCfg = useMemo(() => getEventConfig(form.eventType), [form.eventType]);

  const set = useCallback((key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  }, []);

  const handleEventTypeChange = (nextType) => {
    const nextCfg = getEventConfig(nextType);
    setForm((prev) => ({
      ...prev,
      eventType: nextType,
      theme: themeDirty ? prev.theme : nextCfg.defaultTheme,
      quote: quoteDirty ? prev.quote : nextCfg.defaultQuote,
      timeline: timelineDirty
        ? prev.timeline
        : nextCfg.defaultTimeline.map((t) => ({ ...t })),
      brideName: nextCfg.isCouple ? prev.brideName : '',
      brideParents: nextCfg.isCouple ? prev.brideParents : '',
    }));
    setErrors({});
  };

  const addTimelineEntry = () => {
    setTimelineDirty(true);
    setForm((prev) => ({
      ...prev,
      timeline: [...prev.timeline, { time: '', title: '', icon: 'ceremony' }],
    }));
  };

  const updateTimeline = (idx, field, value) => {
    setTimelineDirty(true);
    setForm((prev) => {
      const tl = [...prev.timeline];
      tl[idx] = { ...tl[idx], [field]: value };
      return { ...prev, timeline: tl };
    });
  };

  const removeTimeline = (idx) => {
    setTimelineDirty(true);
    setForm((prev) => ({
      ...prev,
      timeline: prev.timeline.filter((_, i) => i !== idx),
    }));
  };

  const handlePhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    set('photoFile', file);
    const reader = new FileReader();
    reader.onload = (ev) => set('photoPreview', ev.target.result);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    const { valid, errors: validationErrors } = validateInvitation(form);
    if (!valid) {
      setErrors(validationErrors);
      setMobileTab('edit');
      return;
    }

    setSubmitting(true);

    const payload = new FormData();
    const dataObj = { ...form };
    delete dataObj.photoFile;
    delete dataObj.photoPreview;
    payload.append('data', JSON.stringify(dataObj));
    if (form.photoFile) {
      payload.append('photo', form.photoFile);
    }

    try {
      const res = await fetch('/api/invitations', {
        method: 'POST',
        body: payload,
      });

      if (res.ok) {
        const { id } = await res.json();
        window.location.href = `/invite/${id}`;
        return;
      }
      throw new Error('Backend error');
    } catch {
      try {
        const id = generateId();
        const dataObj2 = { ...form, photoUrl: form.photoPreview || null };
        delete dataObj2.photoFile;
        delete dataObj2.photoPreview;
        localStorage.setItem(`invitation_${id}`, JSON.stringify(dataObj2));
        const base = window.location.pathname.replace(/\/create-invitation\/?$/, '');
        window.location.href = `${base}/invite?id=${id}&local=1`;
        return;
      } catch {
        setSubmitError('Failed to create invitation. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  /* Live preview data with sensible placeholders when fields are empty */
  const previewData = useMemo(
    () => ({
      ...form,
      groomName:
        form.groomName.trim() ||
        (eventCfg.isCouple ? 'Aarav' : 'Aryan'),
      brideName: form.brideName.trim() || 'Diya',
      eventDate: form.eventDate || '2026-12-25',
      eventTime: form.eventTime || '18:00',
      venueName: form.venueName.trim() || 'The Grand Palace',
      city: form.city.trim() || 'Kochi',
      photoUrl: form.photoPreview || null,
    }),
    [form, eventCfg.isCouple]
  );

  const fade = (delay = 0) => ({
    initial: { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.45, delay, ease: [0.16, 1, 0.3, 1] },
  });

  return (
    <div className="inv-form-page">
      {/* Top Bar */}
      <div className="inv-studio-topbar">
        <a href="/" className="inv-studio-back">
          ← Back to Site
        </a>
        <div className="inv-studio-mobile-tabs">
          <button
            type="button"
            className={`inv-studio-tab ${mobileTab === 'edit' ? 'active' : ''}`}
            onClick={() => setMobileTab('edit')}
          >
            Customize
          </button>
          <button
            type="button"
            className={`inv-studio-tab ${mobileTab === 'preview' ? 'active' : ''}`}
            onClick={() => setMobileTab('preview')}
          >
            Live Preview
          </button>
        </div>
      </div>

      <div className="inv-studio-grid">
        {/* LEFT: Customization Form */}
        <form
          className={`inv-form-container ${mobileTab === 'preview' ? 'inv-hide-mobile' : ''}`}
          onSubmit={handleSubmit}
        >
          <motion.h1 className="inv-form-title" {...fade(0)}>
            Create Your Digital Invitation
          </motion.h1>

          {/* Event Type Selector Pills */}
          <motion.div className="inv-form-group" {...fade(0.04)}>
            <label className="inv-form-label">1. Select Event Type</label>
            <div className="inv-event-pills">
              {EVENT_TYPES.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  className={`inv-event-pill ${form.eventType === t.value ? 'active' : ''}`}
                  onClick={() => handleEventTypeChange(t.value)}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <p className="inv-form-helper">{eventCfg.heading}</p>
          </motion.div>

          {/* Theme Palette Swatches */}
          <motion.div className="inv-form-group" {...fade(0.08)}>
            <label className="inv-form-label">2. Visual Theme &amp; Colors</label>
            <div className="inv-theme-grid">
              {Object.values(THEMES).map((th) => (
                <button
                  key={th.id}
                  type="button"
                  className={`inv-theme-chip ${form.theme === th.id ? 'active' : ''}`}
                  onClick={() => {
                    setThemeDirty(true);
                    set('theme', th.id);
                  }}
                >
                  <span className="inv-theme-dots">
                    {th.swatch.map((c, idx) => (
                      <span key={idx} style={{ background: c }} />
                    ))}
                  </span>
                  <span className="inv-theme-name">{th.name}</span>
                </button>
              ))}
            </div>
          </motion.div>

          {/* Names — adapts to Couple vs Single Honoree (Birthday) */}
          <motion.div className="inv-form-group" {...fade(0.12)}>
            <label className="inv-form-label">
              {eventCfg.isCouple ? '3. Couple / Host Names' : '3. Birthday Star / Honoree'}
            </label>
            {eventCfg.isCouple ? (
              <div className="inv-form-row">
                <div>
                  <input
                    className="inv-form-input"
                    placeholder={
                      form.eventType === 'nikkah' || form.eventType === 'wedding'
                        ? 'Groom Name *'
                        : 'First Partner Name *'
                    }
                    value={form.groomName}
                    onChange={(e) => set('groomName', e.target.value)}
                  />
                  {errors.groomName && <p className="inv-form-error">{errors.groomName}</p>}
                </div>
                <div>
                  <input
                    className="inv-form-input"
                    placeholder={
                      form.eventType === 'nikkah' || form.eventType === 'wedding'
                        ? 'Bride Name *'
                        : 'Second Partner Name *'
                    }
                    value={form.brideName}
                    onChange={(e) => set('brideName', e.target.value)}
                  />
                  {errors.brideName && <p className="inv-form-error">{errors.brideName}</p>}
                </div>
              </div>
            ) : (
              <div className="inv-form-row">
                <div>
                  <input
                    className="inv-form-input"
                    placeholder="Birthday Person's Name *"
                    value={form.groomName}
                    onChange={(e) => set('groomName', e.target.value)}
                  />
                  {errors.groomName && <p className="inv-form-error">{errors.groomName}</p>}
                </div>
                <input
                  className="inv-form-input"
                  placeholder="Milestone / Age (e.g. 21st, 1st) — optional"
                  value={form.milestone}
                  onChange={(e) => set('milestone', e.target.value)}
                />
              </div>
            )}
          </motion.div>

          {/* Anniversary Milestone or Parent / Host Names */}
          <motion.div className="inv-form-group" {...fade(0.16)}>
            <label className="inv-form-label">
              {eventCfg.isCouple
                ? 'Parent Names (optional)'
                : 'Hosted By / Parents (optional)'}
            </label>
            {eventCfg.isCouple ? (
              <div className="inv-form-row">
                <input
                  className="inv-form-input"
                  placeholder="Son of / Family name"
                  value={form.groomParents}
                  onChange={(e) => set('groomParents', e.target.value)}
                />
                <input
                  className="inv-form-input"
                  placeholder="Daughter of / Family name"
                  value={form.brideParents}
                  onChange={(e) => set('brideParents', e.target.value)}
                />
              </div>
            ) : (
              <input
                className="inv-form-input"
                placeholder="e.g. Mr. & Mrs. Sharma / Friends & Family"
                value={form.groomParents}
                onChange={(e) => set('groomParents', e.target.value)}
              />
            )}
            {form.eventType === 'anniversary' && (
              <input
                className="inv-form-input"
                style={{ marginTop: 10 }}
                placeholder="Anniversary Milestone (e.g. 25th Silver Jubilee)"
                value={form.milestone}
                onChange={(e) => set('milestone', e.target.value)}
              />
            )}
          </motion.div>

          {/* Date & Time */}
          <motion.div className="inv-form-group" {...fade(0.2)}>
            <label className="inv-form-label">4. Date &amp; Time</label>
            <div className="inv-form-row">
              <div>
                <input
                  type="date"
                  className="inv-form-input"
                  value={form.eventDate}
                  onChange={(e) => set('eventDate', e.target.value)}
                />
                {errors.eventDate && <p className="inv-form-error">{errors.eventDate}</p>}
              </div>
              <div>
                <input
                  type="time"
                  className="inv-form-input"
                  value={form.eventTime}
                  onChange={(e) => set('eventTime', e.target.value)}
                />
                {errors.eventTime && <p className="inv-form-error">{errors.eventTime}</p>}
              </div>
            </div>
          </motion.div>

          {/* Timeline */}
          <motion.div className="inv-form-group" {...fade(0.24)}>
            <label className="inv-form-label">5. {eventCfg.label} Schedule</label>
            {form.timeline.map((entry, i) => (
              <div className="inv-form-timeline-row" key={i}>
                <input
                  type="time"
                  className="inv-form-input"
                  value={entry.time}
                  onChange={(e) => updateTimeline(i, 'time', e.target.value)}
                  style={{ minHeight: 'auto', padding: '10px 8px' }}
                />
                <input
                  className="inv-form-input"
                  placeholder="Event title"
                  value={entry.title}
                  onChange={(e) => updateTimeline(i, 'title', e.target.value)}
                  style={{ minHeight: 'auto', padding: '10px 12px' }}
                />
                <select
                  className="inv-form-input inv-form-select"
                  value={entry.icon}
                  onChange={(e) => updateTimeline(i, 'icon', e.target.value)}
                  style={{ minHeight: 'auto', padding: '10px 30px 10px 8px', width: 'auto', minWidth: 120 }}
                >
                  {TIMELINE_ICONS.map((ic) => (
                    <option key={ic.id} value={ic.id}>{ic.label}</option>
                  ))}
                </select>
                {form.timeline.length > 1 && (
                  <button
                    type="button"
                    className="inv-form-timeline-remove"
                    onClick={() => removeTimeline(i)}
                    title="Remove"
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
            <button type="button" className="inv-form-add-btn" onClick={addTimelineEntry}>
              + Add Schedule Item
            </button>
          </motion.div>

          {/* Venue */}
          <motion.div className="inv-form-group" {...fade(0.28)}>
            <label className="inv-form-label">6. Venue &amp; Location</label>
            <div className="inv-form-row">
              <div>
                <input
                  className="inv-form-input"
                  placeholder="Venue Name *"
                  value={form.venueName}
                  onChange={(e) => set('venueName', e.target.value)}
                />
                {errors.venueName && <p className="inv-form-error">{errors.venueName}</p>}
              </div>
              <input
                className="inv-form-input"
                placeholder="Hall / Floor (optional)"
                value={form.hallName}
                onChange={(e) => set('hallName', e.target.value)}
              />
            </div>
            <div className="inv-form-row" style={{ marginTop: 12 }}>
              <input
                className="inv-form-input"
                placeholder="City"
                value={form.city}
                onChange={(e) => set('city', e.target.value)}
              />
              <div>
                <input
                  className="inv-form-input"
                  placeholder="Full Address *"
                  value={form.venueAddress}
                  onChange={(e) => set('venueAddress', e.target.value)}
                />
                {errors.venueAddress && <p className="inv-form-error">{errors.venueAddress}</p>}
              </div>
            </div>

            {form.venueAddress.length > 10 && (
              <div className="inv-form-map-preview">
                <iframe
                  src={getMapEmbedUrl(form.venueAddress)}
                  allowFullScreen
                  loading="lazy"
                  title="Map Preview"
                />
              </div>
            )}
          </motion.div>

          {/* Quote */}
          <motion.div className="inv-form-group" {...fade(0.32)}>
            <label className="inv-form-label">7. Quote / Personal Note</label>
            <textarea
              className="inv-form-input"
              rows={3}
              value={form.quote}
              onChange={(e) => {
                setQuoteDirty(true);
                set('quote', e.target.value);
              }}
              style={{ resize: 'vertical' }}
            />
          </motion.div>

          {/* Photo Upload */}
          <motion.div className="inv-form-group" {...fade(0.36)}>
            <label className="inv-form-label">
              {eventCfg.isCouple ? '8. Couple Photo (optional)' : '8. Honoree Photo (optional)'}
            </label>
            <div
              className="inv-form-upload"
              onClick={() => document.getElementById('inv-photo-input')?.click()}
            >
              <input
                type="file"
                id="inv-photo-input"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhoto}
              />
              {form.photoPreview ? (
                <img src={form.photoPreview} alt="Preview" className="inv-form-upload-preview" />
              ) : (
                <div>
                  <p style={{ fontSize: 13, color: 'rgba(197,175,140,0.65)' }}>
                    Click to upload a photo
                  </p>
                </div>
              )}
            </div>
          </motion.div>

          {/* Music & RSVP */}
          <motion.div className="inv-form-group" {...fade(0.4)}>
            <div
              className="inv-toggle"
              onClick={() => set('musicEnabled', !form.musicEnabled)}
              style={{ marginBottom: 16 }}
            >
              <div className={`inv-toggle-track ${form.musicEnabled ? 'active' : ''}`}>
                <div className="inv-toggle-thumb" />
              </div>
              <span
                style={{
                  fontFamily: 'Cinzel, serif',
                  fontSize: 10,
                  letterSpacing: '0.2em',
                  textTransform: 'uppercase',
                  color: '#C5A059',
                }}
              >
                Background Ambient Music
              </span>
            </div>

            <label className="inv-form-label">RSVP Contact (optional)</label>
            <div className="inv-form-row">
              <input
                className="inv-form-input"
                placeholder="Phone Number"
                type="tel"
                value={form.rsvpPhone}
                onChange={(e) => set('rsvpPhone', e.target.value)}
              />
              <input
                className="inv-form-input"
                placeholder="WhatsApp Number"
                type="tel"
                value={form.rsvpWhatsApp}
                onChange={(e) => set('rsvpWhatsApp', e.target.value)}
              />
            </div>
          </motion.div>

          {submitError && (
            <p className="inv-form-error" style={{ textAlign: 'center', marginBottom: 12 }}>
              {submitError}
            </p>
          )}

          <motion.button
            type="submit"
            className="inv-form-submit"
            disabled={submitting}
            {...fade(0.44)}
          >
            {submitting ? (
              <>
                <span className="inv-spinner" />
                Generating...
              </>
            ) : (
              `Generate ${eventCfg.label} Invitation`
            )}
          </motion.button>
        </form>

        {/* RIGHT: Live Interactive Preview */}
        <div className={`inv-studio-preview ${mobileTab === 'edit' ? 'inv-hide-mobile' : ''}`}>
          <div className="inv-studio-preview-header">
            <span>Live Interactive Preview</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button
                type="button"
                className="inv-studio-replay-btn"
                onClick={() => setRevealKey((k) => k + 1)}
              >
                ✦ Replay Reveal
              </button>
              <span className="inv-studio-preview-badge">{eventCfg.label}</span>
            </div>
          </div>
          <div className="inv-studio-preview-frame">
            <InvitationPage previewMode serverData={previewData} revealKey={revealKey} />
          </div>
        </div>
      </div>
    </div>
  );
}
