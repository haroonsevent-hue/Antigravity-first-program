'use client';

import { useState, useEffect } from 'react';
import './invitation.css';

import EnvelopeOpener from './EnvelopeOpener';
import MotionBackdrop from './MotionBackdrop';
import OrnamentalBg from './OrnamentalBg';
import GoldenRevealOverlay from './GoldenRevealOverlay';
import MusicButton from './MusicButton';
import HeroSection from './HeroSection';
import DateReveal from './DateReveal';
import InviteCard from './InviteCard';
import QuoteSection from './QuoteSection';
import TimelineSection from './TimelineSection';
import CountdownSection from './CountdownSection';
import LocationSection from './LocationSection';
import RsvpSection from './RsvpSection';
import InvitationFooter from './InvitationFooter';
import SharePanel from './SharePanel';
import { FONTS_URL, getThemeConfig } from './theme';

/**
 * InvitationPage — Main client-side wrapper that composes all invitation
 * sections into a full-page 3D-animated scrollable mini-website.
 * Supports `previewMode` and `revealKey` for live preview & replay in Studio.
 */
export default function InvitationPage({
  inviteId,
  serverData,
  photoUrl,
  previewMode = false,
  revealKey = 0,
}) {
  const [data, setData] = useState(serverData);
  const [envelopeOpen, setEnvelopeOpen] = useState(previewMode);
  const [showGoldenReveal, setShowGoldenReveal] = useState(false);

  // Sync live updates in previewMode
  useEffect(() => {
    if (previewMode && serverData) {
      setData(serverData);
    }
  }, [previewMode, serverData]);

  // Replay golden reveal in Studio when revealKey increments
  useEffect(() => {
    if (previewMode && revealKey > 0) {
      setShowGoldenReveal(true);
    }
  }, [previewMode, revealKey]);

  // Fallback: try localStorage if no server data
  useEffect(() => {
    if (!previewMode && !data && inviteId) {
      try {
        const localKey = `invitation_${inviteId}`;
        const stored = localStorage.getItem(localKey);
        if (stored) setData(JSON.parse(stored));
      } catch {
        // Ignore parse errors
      }
    }
  }, [data, inviteId, previewMode]);

  // Load Google Fonts
  useEffect(() => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = FONTS_URL;
    document.head.appendChild(link);
    return () => {
      if (document.head.contains(link)) document.head.removeChild(link);
    };
  }, []);

  // Merge photoUrl into data
  useEffect(() => {
    if (photoUrl && data && !data.photoUrl) {
      setData((prev) => ({ ...prev, photoUrl }));
    }
  }, [photoUrl, data]);

  if (!data) {
    return (
      <div
        className="inv-root"
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'column',
          textAlign: 'center',
          padding: '40px',
        }}
      >
        <h1 style={{ fontFamily: 'Cinzel, serif', color: '#C5A059', marginBottom: 16 }}>
          Invitation Not Found
        </h1>
        <p style={{ color: '#8a7e6a' }}>
          This invitation may have been removed or the link is incorrect.
        </p>
        <a
          href="/create-invitation"
          style={{
            marginTop: 24,
            color: '#C5A059',
            textDecoration: 'underline',
            fontFamily: 'Cinzel, serif',
            fontSize: 12,
            letterSpacing: '0.2em',
          }}
        >
          Create Your Own Invitation
        </a>
      </div>
    );
  }

  const theme = getThemeConfig(data.theme, data.eventType);

  const handleEnvelopeOpen = () => {
    setEnvelopeOpen(true);
    setShowGoldenReveal(true);
  };

  return (
    <div
      className={`inv-root ${theme.isDark ? 'inv-theme-dark' : ''}`}
      style={{
        ...theme.vars,
        position: 'relative',
        minHeight: previewMode ? '100%' : '100vh',
      }}
    >
      {/* Rich Ornamental Background (Damask / Starburst + Golden Aura + Double Frame) */}
      <OrnamentalBg eventType={data.eventType} contained={previewMode} />

      {/* 3D Particle & Blinking Glitter Backdrop */}
      {!previewMode && <MotionBackdrop eventType={data.eventType} theme={theme} />}

      {/* Signature Golden Transform & Blinking Starburst Reveal */}
      <GoldenRevealOverlay
        active={showGoldenReveal}
        onComplete={() => setShowGoldenReveal(false)}
      />

      {/* 3D Envelope Opener */}
      {!previewMode && !envelopeOpen && (
        <EnvelopeOpener data={data} theme={theme} onOpen={handleEnvelopeOpen} />
      )}

      {/* Background Music */}
      {!previewMode && <MusicButton enabled={data.musicEnabled} autoStart={envelopeOpen} />}

      {/* Scrollable Invitation Content */}
        {envelopeOpen && (
        <div style={{ position: 'relative', zIndex: 2 }}>
          <HeroSection key={`hero-${revealKey}`} data={data} />
          <DateReveal data={data} />
          <InviteCard data={data} />
          <QuoteSection data={data} />

          {data.timeline && data.timeline.length > 0 && <TimelineSection data={data} />}

          <CountdownSection data={data} />
          <LocationSection data={data} />

          {(data.rsvpPhone || data.rsvpWhatsApp) && <RsvpSection data={data} />}

          {!previewMode && inviteId && (
            <div className="inv-section inv-section-alt" style={{ textAlign: 'center' }}>
              <h3
                style={{
                  fontFamily: 'var(--inv-font-heading)',
                  fontSize: 11,
                  letterSpacing: '0.3em',
                  textTransform: 'uppercase',
                  color: 'var(--inv-gold)',
                  marginBottom: 20,
                }}
              >
                Share This Invitation
              </h3>
              <SharePanel
                inviteId={inviteId}
                data={data}
                groomName={data.groomName}
                brideName={data.brideName}
                eventType={data.eventType}
              />
            </div>
          )}

          <InvitationFooter />
        </div>
      )}
    </div>
  );
}
