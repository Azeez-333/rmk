import React, { useRef } from 'react';
import { SHOWCASE_STUDIES } from '../constants/data';

function TiltShowcaseCard({ study, onSelect, imageHeightClass, isLarge = false }) {
  const cardRef = useRef(null);
  const rafRef = useRef(null);

  const handleMouseMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !window.matchMedia('(pointer: fine)').matches
    ) {
      return;
    }

    const clientX = e.clientX;
    const clientY = e.clientY;

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const rect = el.getBoundingClientRect();
      const px = (clientX - rect.left) / rect.width;
      const py = (clientY - rect.top) / rect.height;
      const maxTilt = isLarge ? 8 : 10;

      const rx = ((0.5 - py) * 2 * maxTilt).toFixed(2);
      const ry = ((px - 0.5) * 2 * maxTilt).toFixed(2);

      el.style.setProperty('--rx', `${rx}deg`);
      el.style.setProperty('--ry', `${ry}deg`);
      el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
      el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
    });
  };

  const handleMouseLeave = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  };

  return (
    <div
      ref={cardRef}
      onClick={() => onSelect(study)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`tilt-card bg-surface-charcoal border border-border-subtle rounded-2xl p-space-md flex flex-col justify-between hover:border-primary-container group cursor-pointer ${
        isLarge ? 'shadow-lg' : 'shadow-md'
      } hover:shadow-primary-container/10`}
    >
      <div
        className={`relative w-full ${imageHeightClass} overflow-hidden rounded-xl border border-border-strong mb-space-md`}
      >
        <img
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          alt={study.title}
          src={study.image}
          loading="lazy"
        />

        {/* Cursor-tracked foil specular sheen */}
        <div
          aria-hidden="true"
          className="tilt-sheen pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        />

        <div className="absolute top-3 left-3 bg-surface-black/90 px-3 py-1 rounded-full text-pure-white font-label-uppercase text-[11px] border border-border-subtle backdrop-blur-sm">
          {study.number} // {study.sector}
        </div>

        {/* Slide-up spec overlay on hover */}
        {(study.specs || study.volume || study.turnaround) && (
          <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-surface-black via-surface-black/90 to-transparent translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 ease-out pointer-events-none">
            {study.specs && (
              <p className="font-body-sm text-[11px] sm:text-xs text-pure-white/90 line-clamp-1 mb-1">
                {study.specs}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-2 font-label-uppercase text-[10px] text-secondary">
              {study.volume && <span>{study.volume}</span>}
              {study.volume && study.turnaround && <span className="text-text-muted">•</span>}
              {study.turnaround && <span className="text-tertiary">{study.turnaround}</span>}
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between">
        <div>
          <span className={`font-label-uppercase text-xs ${study.color} uppercase block mb-0.5`}>
            {study.category}
          </span>
          <h3
            className={`font-headline-md text-headline-md ${
              isLarge ? '' : 'text-[20px]'
            } text-pure-white uppercase`}
          >
            {study.title}
          </h3>
        </div>
        <div
          className={`${
            isLarge ? 'w-10 h-10' : 'w-9 h-9'
          } rounded-full bg-surface-card border border-border-strong flex items-center justify-center text-text-muted group-hover:text-pure-white group-hover:bg-primary-container group-hover:border-primary-container transition-all duration-300 ease-out group-hover:translate-x-1.5 shadow-sm`}
        >
          <span className={`material-symbols-outlined ${isLarge ? 'text-[18px]' : 'text-[16px]'}`}>
            arrow_forward
          </span>
        </div>
      </div>
    </div>
  );
}

export default function Showcase({ onSelectCaseStudy }) {
  const [feature1, feature2, feature3] = SHOWCASE_STUDIES;

  return (
    <section
      id="showcase"
      className="w-full bg-surface-black py-space-3xl px-margin-mobile lg:px-margin border-b border-border-subtle scroll-mt-24"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-space-2xl gap-space-md">
          <div>
            <div className="inline-flex items-center gap-space-xs font-label-uppercase text-xs text-primary-container tracking-widest uppercase mb-1 px-3 py-1 rounded-full bg-surface-card border border-border-strong">
              SELECTED WORK
            </div>
            <h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-pure-white uppercase tracking-tight">
              BRANDS WE <span className="text-primary-container">PACK</span> FOR.
            </h2>
            <p className="font-body-md text-sm sm:text-base text-text-muted mt-2">
              A snapshot of recent runs: luxury rigid boxes, full-bleed cartons, and finishes you can feel.
            </p>
          </div>
          <div className="font-label-uppercase text-xs text-text-muted px-3 py-1.5 rounded-full bg-surface-charcoal border border-border-subtle">
            <span className="text-primary-container font-black">10</span> / CASE STUDIES
          </div>
        </div>

        {/* Bento Grid with Rounded 2XL Corners */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
          {feature1 && (
            <div className="lg:col-span-6">
              <TiltShowcaseCard
                study={feature1}
                onSelect={onSelectCaseStudy}
                imageHeightClass="h-[380px]"
                isLarge
              />
            </div>
          )}

          <div className="lg:col-span-6 flex flex-col gap-gutter">
            {feature2 && (
              <TiltShowcaseCard
                study={feature2}
                onSelect={onSelectCaseStudy}
                imageHeightClass="h-44"
              />
            )}
            {feature3 && (
              <TiltShowcaseCard
                study={feature3}
                onSelect={onSelectCaseStudy}
                imageHeightClass="h-44"
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
