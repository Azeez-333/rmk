import React, { useEffect, useRef, useState } from 'react';
import { Magnetic } from './Magnetic';

const TOTAL_FRAMES = 48;

const ASSEMBLY_STAGES = [
  {
    code: '01',
    title: 'SEPARATED COMPONENTS',
    desc: 'Custom-milled lid, rigid walls, and precision foam insert.',
    threshold: 0,
  },
  {
    code: '02',
    title: 'MICRO-TOLERANCE ALIGNMENT',
    desc: 'Zero-gap structural registration engineered to 0.2mm.',
    threshold: 0.35,
  },
  {
    code: '03',
    title: 'UNIFIED RIGID SHELL',
    desc: 'Hot-foil stamped finish ready for shelf dominance.',
    threshold: 0.72,
  },
];

export default function BoxAssembly({ onOpenStartProject }) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const framesRef = useRef([]);
  const targetProgressRef = useRef(0);
  const currentProgressRef = useRef(0);
  const lastDrawnIndexRef = useRef(-1);

  const [progress, setProgress] = useState(0);
  const [isReady, setIsReady] = useState(false);

  // Pre-decode cropped video frames into ImageBitmaps for zero-lag 60/120fps scroll scrubbing
  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    let cancelled = false;
    const bitmaps = [];

    const drawSourceToCanvas = (source, sx = 0, sy = 0, sw, sh) => {
      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) return;
      if (sw && sh) {
        ctx.drawImage(source, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
      } else {
        ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
      }
    };

    const waitForSeek = (v) =>
      new Promise((resolve) => {
        const onSeeked = () => {
          v.removeEventListener('seeked', onSeeked);
          resolve();
        };
        v.addEventListener('seeked', onSeeked, { once: true });
      });

    const extractFrames = async () => {
      const vw = video.videoWidth;
      const vh = video.videoHeight;
      const duration = video.duration;
      if (!vw || !vh || !Number.isFinite(duration) || duration <= 0) return;

      // Crop bottom-right (~15%) to completely remove the Gemini watermark
      const sx = Math.round(vw * 0.04);
      const sy = Math.round(vh * 0.03);
      const sw = Math.round(vw * 0.82);
      const sh = Math.round(vh * 0.82);

      canvas.width = sw;
      canvas.height = sh;

      // Draw initial frame immediately
      drawSourceToCanvas(video, sx, sy, sw, sh);
      setIsReady(true);

      for (let i = 0; i < TOTAL_FRAMES; i++) {
        if (cancelled) return;
        const t = (i / (TOTAL_FRAMES - 1)) * Math.max(duration - 0.04, 0.01);
        video.currentTime = t;
        await waitForSeek(video);
        if (cancelled) return;

        try {
          const bmp = await createImageBitmap(video, sx, sy, sw, sh);
          bitmaps.push(bmp);
          framesRef.current[i] = bmp;
          if (i === 0 && lastDrawnIndexRef.current <= 0) {
            drawSourceToCanvas(bmp);
            lastDrawnIndexRef.current = 0;
          }
        } catch {
          // Ignore single-frame decode errors
        }
      }
    };

    const onLoadedData = () => {
      extractFrames();
    };

    if (video.readyState >= 2) {
      extractFrames();
    } else {
      video.addEventListener('loadeddata', onLoadedData, { once: true });
    }

    return () => {
      cancelled = true;
      video.removeEventListener('loadeddata', onLoadedData);
      for (const bmp of bitmaps) {
        if (bmp && typeof bmp.close === 'function') bmp.close();
      }
      framesRef.current = [];
    };
  }, []);

  // Smooth scroll-to-frame loop
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let rafId = null;
    let lastReportedPct = -1;

    const updateTargetFromScroll = () => {
      const container = containerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const scrollableDistance = Math.max(container.offsetHeight - window.innerHeight, 1);
      const raw = -rect.top / scrollableDistance;
      targetProgressRef.current = Math.min(Math.max(raw, 0), 1);
    };

    const findNearestFrame = (targetIdx) => {
      const frames = framesRef.current;
      if (frames[targetIdx]) return targetIdx;
      for (let offset = 1; offset < TOTAL_FRAMES; offset++) {
        if (targetIdx - offset >= 0 && frames[targetIdx - offset]) return targetIdx - offset;
        if (targetIdx + offset < TOTAL_FRAMES && frames[targetIdx + offset]) return targetIdx + offset;
      }
      return -1;
    };

    const tick = () => {
      const target = targetProgressRef.current;
      const current = currentProgressRef.current;
      const next = current + (target - current) * 0.18;
      currentProgressRef.current = Math.abs(target - next) < 0.0005 ? target : next;

      const desiredIdx = Math.round(currentProgressRef.current * (TOTAL_FRAMES - 1));
      const availableIdx = findNearestFrame(desiredIdx);

      if (availableIdx !== -1 && availableIdx !== lastDrawnIndexRef.current) {
        const canvas = canvasRef.current;
        const bmp = framesRef.current[availableIdx];
        if (canvas && bmp) {
          const ctx = canvas.getContext('2d', { alpha: false });
          if (ctx) {
            ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
            lastDrawnIndexRef.current = availableIdx;
          }
        }
      }

      const pct = Math.round(currentProgressRef.current * 100);
      if (pct !== lastReportedPct) {
        lastReportedPct = pct;
        setProgress(currentProgressRef.current);
      }

      rafId = requestAnimationFrame(tick);
    };

    updateTargetFromScroll();
    window.addEventListener('scroll', updateTargetFromScroll, { passive: true });
    window.addEventListener('resize', updateTargetFromScroll, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('scroll', updateTargetFromScroll);
      window.removeEventListener('resize', updateTargetFromScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const activeStageIndex = ASSEMBLY_STAGES.reduce(
    (acc, stage, idx) => (progress >= stage.threshold ? idx : acc),
    0
  );
  const progressPct = Math.round(progress * 100);

  return (
    <section
      ref={containerRef}
      aria-label="Scroll-driven box assembly"
      className="relative w-full h-[200vh] bg-surface-black border-b border-border-subtle"
    >
      <div className="sticky top-16 sm:top-20 min-h-[calc(100dvh-4rem)] sm:h-[calc(100dvh-5rem)] w-full flex items-center py-4 lg:py-0 px-margin-mobile lg:px-margin overflow-hidden">
        <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-gutter items-center">
          {/* Left Copy & Stage Indicators */}
          <div className="lg:col-span-5 flex flex-col gap-2.5 sm:gap-4 z-10">
            <div className="inline-flex items-center gap-2 font-label-uppercase text-[11px] text-secondary tracking-widest uppercase px-3 py-1 rounded-full bg-surface-card border border-border-strong w-fit">
              SCROLL TO ASSEMBLE
            </div>

            <h2 className="font-headline-lg text-2xl sm:text-3xl lg:text-4xl text-on-surface uppercase tracking-tight leading-[1.05]">
              ENGINEERED TO <span className="text-primary-container">UNITE</span> IN ONE SNAP.
            </h2>

            {/* 3-Stage Scrubbing Breakdown */}
            <div className="flex flex-col gap-2.5 my-1">
              {ASSEMBLY_STAGES.map((stage, idx) => {
                const isActive = idx === activeStageIndex;
                const isPassed = idx < activeStageIndex;
                return (
                  <Magnetic key={stage.code} strength={0.16} scale={1.015} maxOffset={5}>
                    <div
                      className={`p-3 rounded-xl border transition-all duration-300 ${
                        isActive
                          ? 'bg-surface-charcoal border-primary-container shadow-lg shadow-primary-container/10'
                          : isPassed
                          ? 'bg-surface-charcoal/50 border-border-strong opacity-80'
                          : 'bg-surface-black/60 border-border-subtle opacity-50'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-0.5">
                        <span
                          className={`font-label-uppercase text-[11px] tracking-widest ${
                            isActive ? 'text-primary-container font-bold' : 'text-text-muted'
                          }`}
                        >
                          {stage.code} · {stage.title}
                        </span>
                      </div>
                      <p
                        className={`font-body-sm text-xs sm:text-sm text-text-muted leading-snug ${
                          isActive ? 'block' : 'hidden sm:block'
                        }`}
                      >
                        {stage.desc}
                      </p>
                    </div>
                  </Magnetic>
                );
              })}
            </div>

            {/* Progress Bar + CTA */}
            <div className="flex flex-col gap-3 pt-1">
              <div className="flex items-center justify-between font-label-uppercase text-[11px] text-text-muted">
                <span>ASSEMBLY PROGRESS</span>
                <span className="text-on-surface font-bold">{progressPct}%</span>
              </div>
              <div className="w-full h-1.5 bg-surface-card rounded-full overflow-hidden border border-border-subtle">
                <div
                  className="h-full bg-gradient-to-r from-primary-container via-secondary to-primary-container transition-[width] duration-75"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              <div className="pt-2">
                <Magnetic className="inline-block">
                  <button
                    type="button"
                    onClick={onOpenStartProject}
                    className="foil-shimmer inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary-container text-pure-white font-button-text text-xs sm:text-sm uppercase tracking-wider font-bold hover:brightness-110 transition-all shadow-lg shadow-primary-container/20"
                  >
                    <span>BUILD YOUR CUSTOM BOX</span>
                    <span className="material-symbols-outlined text-base">arrow_forward</span>
                  </button>
                </Magnetic>
              </div>
            </div>
          </div>

          {/* Right Pre-Decoded Canvas Stage (Dark studio frame keeps the black box video seamless) */}
          <div className="lg:col-span-7 relative">
            <div className="relative w-full aspect-video rounded-2xl bg-[#0A0A0A] border border-border-strong overflow-hidden shadow-2xl">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-6 bg-radial-glow opacity-60"
              />

              {/* Offscreen video (avoid display:none so iOS/macOS Safari decodes frames) */}
              <video
                ref={videoRef}
                src="/box-assemble.mp4"
                muted
                playsInline
                preload="auto"
                className="absolute w-px h-px opacity-0 pointer-events-none"
              />

              <canvas
                ref={canvasRef}
                className={`relative z-10 w-full h-full object-cover transition-opacity duration-500 ${
                  isReady ? 'opacity-100' : 'opacity-0'
                }`}
              />

              {/* Subtle bottom-right corner mask */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 right-0 z-10 w-32 h-20 bg-gradient-to-tl from-[#0A0A0A] via-[#0A0A0A]/80 to-transparent"
              />

              {/* Top-left HUD badge */}
              <div className="absolute top-3 left-3 z-20 px-3 py-1 rounded-full bg-black/80 border border-white/15 backdrop-blur-sm font-label-uppercase text-[10px] sm:text-[11px] text-pure-white flex items-center gap-2">
                <span>
                  {progressPct >= 95 ? 'BOX UNITED · 100%' : `ASSEMBLING · ${progressPct}%`}
                </span>
              </div>

              {/* Bottom-right scroll hint */}
              <div
                className={`absolute bottom-3 right-3 z-20 px-3 py-1 rounded-full bg-black/80 border border-white/15 backdrop-blur-sm font-label-uppercase text-[10px] text-white/80 transition-opacity duration-300 ${
                  progressPct > 15 ? 'opacity-0' : 'opacity-100'
                }`}
              >
                SCROLL ↓
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
