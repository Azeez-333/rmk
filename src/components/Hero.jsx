import React, { useEffect, useRef } from 'react';
import { BRAND_INFO } from '../constants/data';
import { Magnetic } from './Magnetic';

const FRAME_COUNT = 96;

// Coarse-to-fine load order so frame-by-frame scrubbing works immediately
const buildLoadOrder = (count) => {
  const order = [];
  const seen = new Set();
  for (const stride of [16, 8, 4, 2, 1]) {
    for (let i = 0; i < count; i += stride) {
      if (!seen.has(i)) {
        seen.add(i);
        order.push(i);
      }
    }
  }
  if (!seen.has(count - 1)) order.push(count - 1);
  return order;
};

export default function Hero({ onOpenStartProject }) {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const videoRef = useRef(null);
  const cueRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!section || !canvas || !video) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const bitmaps = new Array(FRAME_COUNT).fill(null);
    let cancelled = false;
    let lastDrawn = -1;
    let rafId = 0;
    let scheduled = false;

    const getProgress = () => {
      const rect = section.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - window.innerHeight);
      return Math.max(0, Math.min(1, -rect.top / scrollable));
    };

    const nearestLoaded = (idx) => {
      if (bitmaps[idx]) return idx;
      for (let d = 1; d < FRAME_COUNT; d++) {
        if (idx - d >= 0 && bitmaps[idx - d]) return idx - d;
        if (idx + d < FRAME_COUNT && bitmaps[idx + d]) return idx + d;
      }
      return -1;
    };

    const drawFrame = (force = false) => {
      const target = Math.round(getProgress() * (FRAME_COUNT - 1));
      const idx = nearestLoaded(target);
      if (idx < 0 || (!force && idx === lastDrawn)) return;
      const bmp = bitmaps[idx];
      if (!bmp) return;

      const cw = canvas.width;
      const ch = canvas.height;
      const iw = bmp.width;
      const ih = bmp.height;
      const scale = Math.max(cw / iw, ch / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      ctx.drawImage(bmp, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
      lastDrawn = idx;
    };

    const update = () => {
      scheduled = false;
      const rect = section.getBoundingClientRect();
      if (rect.bottom <= 0 || rect.top >= window.innerHeight) return;

      const p = getProgress();
      drawFrame();
      if (cueRef.current) {
        cueRef.current.style.opacity = String(Math.max(0, 1 - p * 4.5));
      }
    };

    const onScroll = () => {
      if (!scheduled) {
        scheduled = true;
        rafId = requestAnimationFrame(update);
      }
    };

    // Size canvas to Retina screen resolution; ignore mobile URL-bar height jitter
    let lastW = 0;
    let lastH = 0;
    const resize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (lastW && w === lastW && Math.abs(h - lastH) < 120) return;
      lastW = w;
      lastH = h;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      drawFrame(true);
    };
    resize();

    const waitForSeek = (v) =>
      new Promise((resolve) => {
        const onSeeked = () => {
          v.removeEventListener('seeked', onSeeked);
          resolve();
        };
        v.addEventListener('seeked', onSeeked, { once: true });
      });

    const extractFrames = async () => {
      const duration = video.duration;
      if (!video.videoWidth || !video.videoHeight || !Number.isFinite(duration) || duration <= 0) {
        return;
      }

      // Paint frame 0 immediately
      try {
        const firstBmp = await createImageBitmap(video);
        if (cancelled) {
          firstBmp.close();
          return;
        }
        bitmaps[0] = firstBmp;
        drawFrame(true);
      } catch {
        // Ignore initial bitmap error
      }

      const order = buildLoadOrder(FRAME_COUNT);
      for (const i of order) {
        if (cancelled) return;
        if (bitmaps[i]) continue;

        const t = (i / (FRAME_COUNT - 1)) * Math.max(duration - 0.03, 0.01);
        video.currentTime = t;
        await waitForSeek(video);
        if (cancelled) return;

        try {
          const bmp = await createImageBitmap(video);
          if (cancelled) {
            bmp.close();
            return;
          }
          bitmaps[i] = bmp;
          const target = Math.round(getProgress() * (FRAME_COUNT - 1));
          if (lastDrawn < 0 || Math.abs(i - target) < Math.abs(lastDrawn - target)) {
            drawFrame(true);
          }
        } catch {
          // Ignore single frame decode error
        }
      }
    };

    const onLoadedData = () => extractFrames();
    if (video.readyState >= 2) {
      extractFrames();
    } else {
      video.addEventListener('loadeddata', onLoadedData, { once: true });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', resize);
    update();

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      video.removeEventListener('loadeddata', onLoadedData);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', resize);
      for (const bmp of bitmaps) {
        if (bmp && typeof bmp.close === 'function') bmp.close();
      }
    };
  }, []);

  const handleScrollToBrief = (e) => {
    e.preventDefault();
    const briefSection = document.getElementById('brief') || document.getElementById('contact');
    if (briefSection) {
      briefSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative w-full h-[220vh] bg-[#0E0E0E] select-none"
    >
      {/* Sticky 100vw x 100vh Stage */}
      <div className="sticky top-0 w-full h-screen overflow-hidden flex flex-col justify-between">
        {/* Offscreen video source for Retina ImageBitmap extraction */}
        <video
          ref={videoRef}
          src="/hero-scroll.mp4"
          muted
          playsInline
          preload="auto"
          className="absolute w-px h-px opacity-0 pointer-events-none"
        />

        {/* Retina High-Quality Frame-by-Frame Canvas */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 z-0 w-full h-full pointer-events-none"
        />

        {/* Top Spacer for Floating Navbar */}
        <div className="h-20 sm:h-24 shrink-0" />

        {/* Bottom-Anchored Compact Headline & CTAs */}
        <div className="relative z-20 w-full max-w-7xl mx-auto px-4 sm:px-margin-mobile lg:px-margin lg:pr-44 pb-20 sm:pb-8 flex flex-col md:flex-row md:items-end justify-between gap-4 shrink-0">
          <div className="flex flex-col items-start">
            <Magnetic strength={0.18} scale={1.03} maxOffset={5}>
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-pure-white/95 border border-secondary/60 text-[#3B0204] font-label-uppercase text-[10px] font-bold tracking-widest uppercase mb-2.5 shadow-md">
                {BRAND_INFO.announcement.status}
              </div>
            </Magnetic>

            <Magnetic strength={0.1} scale={1.01} maxOffset={4}>
              <h1 className="font-display-xl uppercase tracking-tight text-pure-white leading-[1.03] drop-shadow-[0_2px_12px_rgba(0,0,0,0.65)]">
                <span className="block text-2xl sm:text-4xl lg:text-[46px] font-bold">
                  CUSTOM PRINTING &amp;
                </span>
                <span className="block text-2xl sm:text-4xl lg:text-[46px] text-[#E51C23] font-black">
                  PACKAGING SOLUTIONS
                </span>
              </h1>
            </Magnetic>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 shrink-0">
            <Magnetic strength={0.28} scale={1.03} maxOffset={6}>
              <button
                onClick={onOpenStartProject}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-primary-container text-pure-white font-button-text text-xs font-semibold uppercase tracking-wider transition-colors duration-300 hover:bg-[#3B0204] shadow-xl cursor-pointer active:scale-95 group"
              >
                <span>REQUEST A QUOTE</span>
                <span className="material-symbols-outlined text-[16px] group-hover:translate-x-1 transition-transform">
                  arrow_forward
                </span>
              </button>
            </Magnetic>

            <Magnetic strength={0.28} scale={1.03} maxOffset={6}>
              <a
                href="#brief"
                onClick={handleScrollToBrief}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-pure-white/95 border border-secondary text-[#3B0204] font-button-text text-xs font-semibold uppercase tracking-wider transition-colors duration-300 hover:bg-secondary hover:text-pure-white shadow-xl cursor-pointer group"
              >
                <span>WHATSAPP RMK</span>
                <span className="material-symbols-outlined text-[16px] group-hover:translate-x-1 transition-transform">
                  chat
                </span>
              </a>
            </Magnetic>

            <div
              ref={cueRef}
              className="hidden lg:flex items-center px-3.5 py-2.5 rounded-full bg-pure-white/90 border border-secondary/50 text-[10px] font-label-uppercase tracking-widest text-[#3B0204] shadow-md"
            >
              SCROLL ↓
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
