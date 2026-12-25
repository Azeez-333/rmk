import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/**
 * Lightweight rAF-throttled GSAP magnetic wrapper supporting mouse & touch.
 */
export function Magnetic({
  children,
  strength = 0.22,
  scale = 1.02,
  maxOffset = 8,
  className = '',
}) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hasFinePointer = window.matchMedia('(pointer: fine)').matches;
    if (prefersReducedMotion || !hasFinePointer) return;

    const effectiveStrength = strength * 0.38;
    const maxY = Math.round(maxOffset * 0.72);
    let rafId = null;
    let lastX = 0;
    let lastY = 0;

    const applyPull = () => {
      rafId = null;
      const rect = el.getBoundingClientRect();
      const currentX = Number(gsap.getProperty(el, 'x')) || 0;
      const currentY = Number(gsap.getProperty(el, 'y')) || 0;

      const restingCenterX = rect.left - currentX + rect.width / 2;
      const restingCenterY = rect.top - currentY + rect.height / 2;

      const targetX = clamp((lastX - restingCenterX) * effectiveStrength, -maxOffset, maxOffset);
      const targetY = clamp((lastY - restingCenterY) * effectiveStrength, -maxY, maxY);

      gsap.to(el, {
        x: targetX,
        y: targetY,
        scale,
        duration: 0.28,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    };

    const pullToward = (clientX, clientY) => {
      lastX = clientX;
      lastY = clientY;
      if (rafId === null) {
        rafId = window.requestAnimationFrame(applyPull);
      }
    };

    const springBack = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      gsap.to(el, {
        x: 0,
        y: 0,
        scale: 1,
        duration: 0.5,
        ease: 'elastic.out(1, 0.5)',
        overwrite: 'auto',
      });
    };

    const handleMouseMove = (e) => pullToward(e.clientX, e.clientY);
    const handleTouchStart = (e) => {
      const touch = e.touches[0];
      if (touch) pullToward(touch.clientX, touch.clientY);
    };
    const handleTouchMove = (e) => {
      const touch = e.touches[0];
      if (touch) pullToward(touch.clientX, touch.clientY);
    };

    el.addEventListener('mousemove', handleMouseMove, { passive: true });
    el.addEventListener('mouseleave', springBack, { passive: true });
    el.addEventListener('touchstart', handleTouchStart, { passive: true });
    el.addEventListener('touchmove', handleTouchMove, { passive: true });
    el.addEventListener('touchend', springBack, { passive: true });
    el.addEventListener('touchcancel', springBack, { passive: true });

    return () => {
      el.removeEventListener('mousemove', handleMouseMove);
      el.removeEventListener('mouseleave', springBack);
      el.removeEventListener('touchstart', handleTouchStart);
      el.removeEventListener('touchmove', handleTouchMove);
      el.removeEventListener('touchend', springBack);
      el.removeEventListener('touchcancel', springBack);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      gsap.killTweensOf(el);
    };
  }, [strength, scale, maxOffset]);

  return (
    <div ref={ref} className={`magnetic-wrap ${className}`.trim()}>
      {children}
    </div>
  );
}
