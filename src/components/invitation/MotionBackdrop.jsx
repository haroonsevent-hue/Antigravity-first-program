'use client';

/**
 * MotionBackdrop
 * ──────────────
 * Rich 3D-projected golden glitter, twinkling 4-point stars, glowing bokeh orbs,
 * and drifting petals / celebratory confetti.
 */

import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

export default function MotionBackdrop({ eventType = 'wedding', theme }) {
  const canvasRef = useRef(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const onResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    const isBirthday = eventType === 'birthday';
    const p1 = theme?.vars?.['--inv-particle-1'] || '#D4AF37';
    const p2 = theme?.vars?.['--inv-particle-2'] || '#FFF1B8';

    const count = Math.min(72, Math.max(36, Math.floor(width / 22)));
    const particles = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      z: 0.35 + Math.random() * 0.95,
      size: isBirthday ? 4.5 + Math.random() * 7 : 3 + Math.random() * 6,
      vx: (Math.random() - 0.5) * (isBirthday ? 0.55 : 0.25),
      vy: isBirthday ? -(0.3 + Math.random() * 0.6) : -(0.15 + Math.random() * 0.35),
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.035,
      tilt: Math.random() * Math.PI,
      vTilt: 0.02 + Math.random() * 0.03,
      blinkPhase: Math.random() * Math.PI * 2,
      blinkSpeed: 0.04 + Math.random() * 0.07,
      baseAlpha: 0.35 + Math.random() * 0.6,
      color: i % 2 === 0 ? p1 : p2,
      kind:
        i % 3 === 0
          ? 'twinkle'
          : isBirthday && i % 4 === 1
          ? 'ribbon'
          : i % 5 === 0
          ? 'petal'
          : 'bokeh',
    }));

    const drawTwinkleStar = (cx, cy, r, rot) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        ctx.lineTo(
          Math.cos(a + Math.PI / 4) * (r * 0.24),
          Math.sin(a + Math.PI / 4) * (r * 0.24)
        );
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      const scrollShift = (window.scrollY || 0) * 0.06;

      for (const p of particles) {
        p.x += p.vx * p.z;
        p.y += p.vy * p.z;
        p.rot += p.vRot;
        p.tilt += p.vTilt;
        p.blinkPhase += p.blinkSpeed;

        if (p.y < -30) {
          p.y = height + 30;
          p.x = Math.random() * width;
        }
        if (p.x < -30) p.x = width + 30;
        if (p.x > width + 30) p.x = -30;

        const drawY =
          (((p.y - scrollShift * p.z) % (height + 60)) + (height + 60)) % (height + 60) - 30;
        const blink = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(p.blinkPhase));
        const alpha = p.baseAlpha * p.z * blink;

        ctx.globalAlpha = Math.min(1, alpha);
        ctx.fillStyle = p.color;

        if (p.kind === 'twinkle') {
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 10;
          drawTwinkleStar(p.x, drawY, p.size * 1.45 * (0.7 + 0.5 * blink), p.rot);
          ctx.shadowBlur = 0;
        } else if (p.kind === 'bokeh') {
          const grad = ctx.createRadialGradient(p.x, drawY, 0, p.x, drawY, p.size * p.z * 2.2);
          grad.addColorStop(0, p.color);
          grad.addColorStop(1, 'transparent');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, drawY, p.size * p.z * 2.2, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'petal') {
          ctx.save();
          ctx.translate(p.x, drawY);
          ctx.rotate(p.rot);
          ctx.scale(Math.max(0.25, Math.abs(Math.cos(p.tilt))), 1);
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 1.15, p.size * 0.55, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          ctx.save();
          ctx.translate(p.x, drawY);
          ctx.rotate(p.rot);
          ctx.scale(Math.cos(p.tilt), 1);
          ctx.fillRect(-p.size, -p.size * 0.45, p.size * 2, p.size * 0.9);
          ctx.restore();
        }
      }

      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, [eventType, theme, reduced]);

  if (reduced) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 1,
      }}
    />
  );
}
