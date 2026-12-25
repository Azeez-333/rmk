import React, { useEffect, useState } from 'react';
import { METRICS } from '../constants/data';
import { useInView } from '../hooks/useInView';
import { Magnetic } from './Magnetic';

function AnimatedNumber({ target, active }) {
  const numericTarget = Number.parseInt(target, 10);
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!active || Number.isNaN(numericTarget) || prefersReducedMotion) return;

    const duration = 900;
    const start = performance.now();
    let rafId = null;

    const step = (now) => {
      const elapsed = Math.min((now - start) / duration, 1);
      // Cubic ease-out for snappy industrial settle
      const eased = 1 - Math.pow(1 - elapsed, 3);
      setDisplay(Math.round(eased * numericTarget));
      if (elapsed < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [active, numericTarget, prefersReducedMotion]);

  if (Number.isNaN(numericTarget)) return target;
  return prefersReducedMotion ? numericTarget : display;
}

export default function Metrics() {
  const [sectionRef, isInView] = useInView({ threshold: 0.2, triggerOnce: true });

  return (
    <section
      ref={sectionRef}
      className="w-full bg-surface-black py-8 sm:py-space-2xl px-4 sm:px-margin-mobile lg:px-margin border-b border-border-subtle"
    >
      <div className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-gutter">
        {METRICS.map((metric, idx) => (
          <Magnetic key={idx} strength={0.18} scale={1.02} maxOffset={6} className="h-full">
            <div
              data-metric-card
              className="h-full p-3.5 sm:p-space-lg rounded-2xl bg-surface-charcoal border border-border-subtle hover:border-primary-container transition-colors duration-300 flex flex-col justify-between group shadow-md hover:shadow-primary-container/5"
            >
              <div className="flex items-baseline justify-between mb-space-sm gap-1">
                <span className="font-metric-num text-2xl sm:text-4xl lg:text-metric-num text-on-surface flex items-baseline tracking-tight tabular-nums">
                  <AnimatedNumber target={metric.value} active={isInView} />
                  <span
                    className={`${metric.color} ${
                      metric.isTextSuffix ? 'text-base sm:text-headline-md font-bold' : ''
                    }`}
                  >
                    {metric.suffix}
                  </span>
                </span>
                <span
                  className={`font-label-uppercase text-[10px] sm:text-xs px-2 py-0.5 rounded-full bg-surface-black border border-border-subtle ${metric.color} shrink-0`}
                >
                  {metric.code}
                </span>
              </div>
              <p className="font-label-uppercase text-[10px] sm:text-xs text-text-muted uppercase tracking-widest group-hover:text-on-surface transition-colors">
                {metric.label}
              </p>
            </div>
          </Magnetic>
        ))}
      </div>
    </section>
  );
}
