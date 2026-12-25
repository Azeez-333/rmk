import React, { useEffect, useRef, useState } from 'react';
import { BRAND_INFO } from '../constants/data';
import { Magnetic } from './Magnetic';

const FRAME_COUNT = 48;

const HERO_QUOTES = [
  {
    tag: 'CUSTOM SPECIFICATION',
    text: '“Every box engineered to your exact dimensions—never a generic template.”',
  },
  {
    tag: 'PRINT & FINISHING',
    text: '“Foil stamping, UV precision, and tactile boards built for shelf dominance.”',
  },
  {
    tag: 'RMK ENTERPRISES · CHENNAI',
    text: '“Designed to your specifications. Produced with quality. Delivered on time.”',
  },
];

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

export default function Hero({ onOpenStartProject, onOpenEnquiry }) {
  const sectionRef = useRef(null);
  const spacerRef = useRef(null);
  const canvasRef = useRef(null);
  const videoRef = useRef(null);
  const cueRef = useRef(null);
  const activeQuoteRef = useRef(0);
  const hasDrawnRef = useRef(false);
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [hasCanvasFrame, setHasCanvasFrame] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    const spacer = spacerRef.current;
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!section || !spacer || !canvas || !video) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const isMobileViewport = window.innerWidth < 768;
    const frameCount = isMobileViewport ? 32 : FRAME_COUNT;
    const bitmaps = new Array(frameCount).fill(null);
    let cancelled = false;
    let lastDrawn = -1;
    let rafId = 0;
    let scheduled = false;

    const getProgress = () => {
      const scrollable = Math.max(1, spacer.offsetHeight);
      return Math.max(0, Math.min(1, window.scrollY / scrollable));
    };

    const nearestLoaded = (idx) => {
      if (bitmaps[idx]) return idx;
      for (let d = 1; d < frameCount; d++) {
        if (idx - d >= 0 && bitmaps[idx - d]) return idx - d;
        if (idx + d < frameCount && bitmaps[idx + d]) return idx + d;
      }
      return -1;
    };

    const drawFrame = (force = false) => {
      const target = Math.round(getProgress() * (frameCount - 1));
      const idx = nearestLoaded(target);
      if (idx < 0 || (!force && idx === lastDrawn)) return;
      const bmp = bitmaps[idx];
      if (!bmp) return;

      const cw = canvas.width;
      const ch = canvas.height;
      const iw = bmp.width;
      const ih = bmp.height;

      if (cw < ch) {
        // Portrait mobile: crop to the right 62% (containing the full RMK box) and extend top/bottom edge pixels seamlessly
        const sx = Math.round(iw * 0.36);
        const sw = Math.round(iw * 0.64);
        const dh = Math.round(ih * (cw / sw));
        const dy = Math.round(ch * 0.11);

        // Extend top edge upward behind navbar
        ctx.drawImage(bmp, sx, 2, sw, 4, 0, 0, cw, dy + 2);
        // Extend bottom edge downward behind headline & CTAs
        ctx.drawImage(bmp, sx, ih - 6, sw, 4, 0, dy + dh - 2, cw, ch - (dy + dh) + 4);
        // Draw crisp uncropped RMK box
        ctx.drawImage(bmp, sx, 0, sw, ih, 0, dy, cw, dh);
      } else {
        const scale = Math.max(cw / iw, ch / ih);
        const dw = iw * scale;
        const dh = ih * scale;
        ctx.drawImage(bmp, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
      }
      lastDrawn = idx;
      if (!hasDrawnRef.current) {
        hasDrawnRef.current = true;
        setHasCanvasFrame(true);
      }
    };

    const update = () => {
      scheduled = false;
      if (window.scrollY > spacer.offsetHeight + window.innerHeight + 100) return;

      const p = getProgress();
      drawFrame();
      if (cueRef.current) {
        cueRef.current.style.opacity = String(Math.max(0, 1 - p * 4.5));
      }
      const nextQuoteIdx = p < 0.35 ? 0 : p < 0.7 ? 1 : 2;
      if (nextQuoteIdx !== activeQuoteRef.current) {
        activeQuoteRef.current = nextQuoteIdx;
        setQuoteIdx(nextQuoteIdx);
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
      const dpr = Math.min(window.devicePixelRatio || 1, isMobileViewport ? 1.25 : 1.5);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'medium';
      drawFrame(true);
    };
    resize();

    const waitForSeek = (v) =>
      new Promise((resolve) => {
        let settled = false;
        const done = () => {
          if (settled) return;
          settled = true;
          v.removeEventListener('seeked', done);
          clearTimeout(timer);
          resolve();
        };
        const timer = setTimeout(done, 260);
        v.addEventListener('seeked', done, { once: true });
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

      const order = buildLoadOrder(frameCount);
      for (const i of order) {
        if (cancelled) return;
        if (bitmaps[i]) continue;

        const t = (i / (frameCount - 1)) * Math.max(duration - 0.03, 0.01);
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
          const target = Math.round(getProgress() * (frameCount - 1));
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
      // Trigger iOS Safari preloading
      video.load();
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
    if (onOpenEnquiry) {
      onOpenEnquiry();
      return;
    }
    const briefSection = document.getElementById('brief') || document.getElementById('contact');
    if (briefSection) {
      briefSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <section
        ref={sectionRef}
        id="home"
        className="sticky top-0 z-[1] w-full h-[100dvh] overflow-hidden flex flex-col justify-between rmk-mesh-bg select-none"
      >
        {/* Base video (visible while ImageBitmaps buffer; matches mobile top framing) */}
        <video
          ref={videoRef}
          src="/hero-scroll.mp4"
          muted
          playsInline
          preload="auto"
          className="absolute inset-0 z-0 w-full h-full object-contain object-[50%_14%] lg:object-cover lg:object-center pointer-events-none"
        />

        {/* Retina High-Quality Frame-by-Frame Canvas */}
        <canvas
          ref={canvasRef}
          className={`absolute inset-0 z-[1] w-full h-full pointer-events-none transition-opacity duration-200 ${
            hasCanvasFrame ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Top Spacer for Floating Navbar */}
        <div className="h-20 sm:h-24 shrink-0" />

        {/* Left-Side Column on Desktop / Bottom Column on Mobile (clear of box and FloatingCta) */}
        <div className="relative z-20 w-full max-w-7xl mx-auto px-4 sm:px-margin-mobile lg:px-margin mt-auto mb-14 sm:mb-16 lg:my-auto">
          <div className="w-full max-w-lg flex flex-col items-start gap-2.5 sm:gap-4">
            <Magnetic strength={0.18} scale={1.03} maxOffset={5}>
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-pure-white/95 border border-secondary/60 text-[#3B0204] font-label-uppercase text-[10px] font-bold tracking-widest uppercase shadow-md">
                {BRAND_INFO.announcement.status}
              </div>
            </Magnetic>

            <Magnetic strength={0.1} scale={1.01} maxOffset={4}>
              <h1 className="font-display-xl uppercase tracking-tight text-[#3B0204] lg:text-pure-white leading-[1.03] lg:drop-shadow-[0_2px_12px_rgba(0,0,0,0.55)]">
                <span className="block text-2xl sm:text-4xl lg:text-[44px] font-bold">
                  CUSTOM PRINTING &amp;
                </span>
                <span className="block text-2xl sm:text-4xl lg:text-[44px] text-[#E51C23] font-black">
                  PACKAGING SOLUTIONS
                </span>
              </h1>
            </Magnetic>

            <Magnetic strength={0.18} scale={1.02} maxOffset={6} className="w-full max-w-md">
              <div className="p-3.5 sm:p-5 rounded-2xl bg-pure-white/95 backdrop-blur-md border border-secondary/50 shadow-[0_14px_34px_rgba(59,2,4,0.12)] text-[#3B0204]">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-label-uppercase text-[10px] tracking-widest text-primary-container font-bold">
                    {HERO_QUOTES[quoteIdx].tag}
                  </span>
                  <span className="font-label-uppercase text-[10px] text-secondary font-bold">
                    0{quoteIdx + 1} / 0{HERO_QUOTES.length}
                  </span>
                </div>
                <blockquote className="font-headline-md text-sm sm:text-base text-[#3B0204] font-semibold leading-snug">
                  {HERO_QUOTES[quoteIdx].text}
                </blockquote>
              </div>
            </Magnetic>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 w-full sm:w-auto pt-1">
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
            </div>
          </div>
        </div>

        {/* Bottom Scroll Cue (hidden on mobile where FloatingCta sits at bottom-right) */}
        <div className="relative z-20 pb-5 px-4 hidden lg:flex justify-center shrink-0">
          <div
            ref={cueRef}
            className="inline-flex items-center px-4 py-1.5 rounded-full bg-pure-white/90 border border-secondary/50 text-[10px] font-label-uppercase tracking-widest text-[#3B0204] shadow-md"
          >
            SCROLL ↓
          </div>
        </div>
      </section>

      {/* Exact scrub distance matching Hero box opening before Our Customers rises over Hero */}
      <div ref={spacerRef} aria-hidden="true" className="w-full h-[45vh] sm:h-[55vh] pointer-events-none" />
    </>
  );
}
