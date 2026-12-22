'use client';

/**
 * ScratchCanvas
 * ─────────────
 * A reusable scratch-to-reveal canvas overlay.
 * Fills with a gold gradient on mount; mouse/touch scratches reveal content beneath.
 * Calls `onReveal()` once >50 % of surface is erased.
 * Also supports a single-tap fallback that fades the canvas away.
 *
 * Props:
 *   width   – pixel width  (number)
 *   height  – pixel height (number)
 *   onReveal – callback when tile is considered "revealed"
 *   color   – optional override; defaults to internal gold gradient
 */

import { useRef, useEffect, useCallback, useState } from 'react';

export default function ScratchCanvas({ width, height, onReveal, color }) {
  const canvasRef = useRef(null);
  const isDrawing = useRef(false);
  const revealed  = useRef(false);
  const [fadingOut, setFadingOut] = useState(false);

  /* ── Draw initial champagne-pearl frost pattern ──────────── */
  const fillCanvas = useCallback((ctx, w, h) => {
    // Soft champagne-ivory gradient base matching reference tiles
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#F6F2EA');
    grad.addColorStop(0.45, '#EAE1CE');
    grad.addColorStop(0.75, '#DECBA6');
    grad.addColorStop(1, '#CBB07E');
    ctx.fillStyle = color || grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle pearl shimmer texture
    for (let i = 0; i < w * h * 0.04; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.22})`;
      ctx.fillRect(x, y, 1, 1);
    }

    // Soft radial highlight in center
    const glow = ctx.createRadialGradient(w * 0.5, h * 0.4, 4, w * 0.5, h * 0.4, w * 0.65);
    glow.addColorStop(0, 'rgba(255,255,255,0.55)');
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
  }, [color]);

  /* ── Initialise canvas on mount ──────────────────────────── */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    canvas.width  = width;
    canvas.height = height;
    fillCanvas(ctx, width, height);
  }, [width, height, fillCanvas]);

  /* ── Get % of erased pixels ──────────────────────────────── */
  const getErasedPercent = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return 0;
    const ctx  = canvas.getContext('2d', { willReadFrequently: true });
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let transparent = 0;
    // Check alpha channel (every 4th byte)
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] === 0) transparent++;
    }
    return transparent / (data.length / 4);
  }, []);

  /* ── Scratch (erase) at a point ──────────────────────────── */
  const scratch = useCallback((x, y) => {
    const canvas = canvasRef.current;
    if (!canvas || revealed.current) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';

    // Check reveal threshold (throttle to every ~10 calls)
    if (Math.random() < 0.15) {
      const pct = getErasedPercent();
      if (pct > 0.5) {
        revealed.current = true;
        onReveal?.();
      }
    }
  }, [getErasedPercent, onReveal]);

  /* ── Coordinates helper ──────────────────────────────────── */
  const getPos = useCallback((e) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: (clientX - rect.left) * (width / rect.width),
      y: (clientY - rect.top)  * (height / rect.height),
    };
  }, [width, height]);

  /* ── Mouse handlers ──────────────────────────────────────── */
  const handlePointerDown = useCallback((e) => {
    isDrawing.current = true;
    const { x, y } = getPos(e);
    scratch(x, y);
  }, [getPos, scratch]);

  const handlePointerMove = useCallback((e) => {
    if (!isDrawing.current) return;
    const { x, y } = getPos(e);
    scratch(x, y);
  }, [getPos, scratch]);

  const handlePointerUp = useCallback(() => {
    if (isDrawing.current) {
      isDrawing.current = false;
      // Check once more on release
      if (!revealed.current) {
        const pct = getErasedPercent();
        if (pct > 0.5) {
          revealed.current = true;
          onReveal?.();
        }
      }
    }
  }, [getErasedPercent, onReveal]);

  /* ── Touch handlers ──────────────────────────────────────── */
  const handleTouchStart = useCallback((e) => {
    e.preventDefault();
    isDrawing.current = true;
    const { x, y } = getPos(e);
    scratch(x, y);
  }, [getPos, scratch]);

  const handleTouchMove = useCallback((e) => {
    e.preventDefault();
    if (!isDrawing.current) return;
    const { x, y } = getPos(e);
    scratch(x, y);
  }, [getPos, scratch]);

  const handleTouchEnd = useCallback((e) => {
    e.preventDefault();
    handlePointerUp();
  }, [handlePointerUp]);

  /* ── Tap fallback: single tap fades the entire canvas ────── */
  const handleClick = useCallback(() => {
    if (revealed.current) return;
    // If barely scratched, treat click as a tap-to-reveal
    const pct = getErasedPercent();
    if (pct < 0.1) {
      setFadingOut(true);
      revealed.current = true;
      setTimeout(() => onReveal?.(), 350);
    }
  }, [getErasedPercent, onReveal]);

  return (
    <canvas
      ref={canvasRef}
      className="inv-scratch-canvas"
      style={{
        opacity: fadingOut ? 0 : 1,
        transition: fadingOut ? 'opacity 0.35s ease-out' : undefined,
      }}
      onMouseDown={handlePointerDown}
      onMouseMove={handlePointerMove}
      onMouseUp={handlePointerUp}
      onMouseLeave={handlePointerUp}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onClick={handleClick}
    />
  );
}
