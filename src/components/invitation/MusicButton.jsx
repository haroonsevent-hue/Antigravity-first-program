'use client';

/**
 * MusicButton
 * ───────────
 * Floating play/pause button for background music.
 * Uses provided audioSrc if available, or synthesizes a gentle
 * ambient celebratory chord progression via Web Audio API so it
 * always works out of the box.
 */

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function MusicButton({ enabled, audioSrc, autoStart = false }) {
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef(null);
  const ctxRef = useRef(null);
  const timerRef = useRef(null);

  const stopSynth = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (ctxRef.current && ctxRef.current.state !== 'closed') {
      ctxRef.current.close().catch(() => {});
      ctxRef.current = null;
    }
  }, []);

  const startSynth = useCallback(() => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      const ctx = new AudioCtx();
      ctxRef.current = ctx;

      // Soft warm harp/chime arpeggio notes (C major 9 / F major 7)
      const chords = [
        [261.63, 329.63, 392.0, 493.88, 587.33],
        [220.0, 261.63, 329.63, 392.0, 523.25],
        [174.61, 220.0, 261.63, 329.63, 440.0],
        [196.0, 246.94, 293.66, 392.0, 493.88],
      ];
      let step = 0;

      const playNote = () => {
        if (!ctxRef.current || ctxRef.current.state === 'closed') return;
        const chord = chords[Math.floor(step / 5) % chords.length];
        const freq = chord[step % chord.length];
        step++;

        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.045, now + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 2.5);
      };

      playNote();
      timerRef.current = setInterval(playNote, 650);
      return true;
    } catch {
      return false;
    }
  }, []);

  useEffect(() => {
    return () => stopSynth();
  }, [stopSynth]);

  useEffect(() => {
    if (!enabled || !autoStart) return;
    if (audioSrc && audioRef.current) {
      audioRef.current
        .play()
        .then(() => setPlaying(true))
        .catch(() => {});
    } else if (!playing) {
      const ok = startSynth();
      if (ok) setPlaying(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, autoStart, audioSrc]);

  if (!enabled) return null;

  const toggle = (e) => {
    e.stopPropagation();
    if (audioSrc && audioRef.current) {
      if (playing) {
        audioRef.current.pause();
        setPlaying(false);
      } else {
        audioRef.current.play().then(() => setPlaying(true)).catch(() => {});
      }
      return;
    }

    if (playing) {
      stopSynth();
      setPlaying(false);
    } else {
      const ok = startSynth();
      if (ok) setPlaying(true);
    }
  };

  return (
    <AnimatePresence>
      <motion.button
        type="button"
        className={`inv-music-btn ${playing ? 'playing' : ''}`}
        onClick={toggle}
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.6 }}
        transition={{ duration: 0.35 }}
        aria-label={playing ? 'Pause music' : 'Play music'}
        title={playing ? 'Pause music' : 'Play music'}
      >
        {audioSrc && <audio ref={audioRef} src={audioSrc} loop preload="auto" />}
        {playing ? (
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <rect x="3.5" y="2.5" width="3" height="11" rx="1" />
            <rect x="9.5" y="2.5" width="3" height="11" rx="1" />
          </svg>
        ) : (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <polygon points="7,4 20,12 7,20" />
          </svg>
        )}
      </motion.button>
    </AnimatePresence>
  );
}
