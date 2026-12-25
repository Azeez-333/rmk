import React, { useState } from 'react';
import { PROCESS_STEPS } from '../constants/data';
import { Magnetic } from './Magnetic';

export default function Process() {
  const [hoveredStep, setHoveredStep] = useState(null);
  const [selectedStep, setSelectedStep] = useState(null);

  // Active limit: if hovered, use hoveredStep; else if selected, use selectedStep; otherwise null (all active)
  const activeLimit = hoveredStep !== null ? hoveredStep : selectedStep;

  return (
    <section
      id="process"
      className="w-full bg-transparent py-10 sm:py-14 px-margin-mobile lg:px-margin overflow-hidden scroll-mt-24 select-none"
    >
      <div className="max-w-7xl mx-auto flex flex-col items-center">
        {/* Compact Header */}
        <div className="text-center max-w-2xl mb-8 sm:mb-10">
          <span className="inline-block px-4 py-1 rounded-full bg-surface-card border border-secondary/40 text-secondary font-label-uppercase text-[11px] tracking-widest uppercase mb-1">
            PRODUCTION LIFECYCLE
          </span>
          <h2 className="font-headline-lg text-2xl sm:text-3xl md:text-headline-lg text-on-surface uppercase tracking-tight mt-1">
            OUR PROCESS
          </h2>
          <p className="font-body-md text-xs sm:text-sm text-text-muted mt-1.5">
            Streamlined from concept to delivery with strict quality gates at each milestone.
          </p>
        </div>

        {/* Static 5-Step Connected Timeline (Horizontal scroll on narrow mobile, 5 columns on desktop) */}
        <div
          className="w-full overflow-x-auto pb-2 -mx-4 px-4 md:mx-0 md:px-0 md:overflow-visible"
          onMouseLeave={() => setHoveredStep(null)}
        >
          <div className="relative min-w-[760px] md:min-w-0 w-full">
            {/* Connecting 4 Line Segments */}
            <div className="flex absolute top-6 sm:top-7 left-0 right-0 w-full px-[10%] z-0 items-center">
              {[1, 2, 3, 4].map((connectorIdx) => {
                const isConnectorActive =
                  activeLimit === null || connectorIdx < activeLimit;

                return (
                  <div
                    key={connectorIdx}
                    className="flex-1 h-[2px] bg-border-strong rounded-full relative overflow-hidden"
                  >
                    <div
                      className="absolute inset-0 bg-primary-container rounded-full transition-all duration-300 ease-out"
                      style={{
                        width: isConnectorActive ? '100%' : '0%',
                        opacity: isConnectorActive ? 1 : 0.2,
                      }}
                    />
                  </div>
                );
              })}
            </div>

            {/* 5 Step Blocks */}
            <div className="relative z-10 grid grid-cols-5 gap-4 md:gap-space-lg">
              {PROCESS_STEPS.map((stepItem) => {
                const stepNum = stepItem.step;
                const isActive = activeLimit === null || stepNum <= activeLimit;
                const isFocal = activeLimit !== null && stepNum === activeLimit;

                return (
                  <Magnetic key={stepNum} strength={0.16} scale={1.03} maxOffset={5}>
                    <div
                      onClick={() => setSelectedStep(stepNum === selectedStep ? null : stepNum)}
                      onMouseEnter={() => setHoveredStep(stepNum)}
                      className="process-step group flex flex-col items-center text-center cursor-pointer select-none"
                    >
                      {/* Step Circle */}
                      <div
                        className={`step-circle w-12 h-12 sm:w-14 sm:h-14 rounded-full border-2 flex items-center justify-center font-headline-md text-base sm:text-headline-md mb-3 transition-all duration-300 ease-out ${
                          isActive
                            ? 'bg-primary-container text-pure-white border-pure-white shadow-[0_0_20px_rgba(224,62,56,0.35)] scale-100'
                            : 'bg-surface-card border-border-strong text-text-muted/60 shadow-none scale-95'
                        } ${isFocal ? 'scale-110 ring-4 ring-primary-container/30' : ''}`}
                      >
                        0{stepNum}
                      </div>

                      {/* Step Title */}
                      <h3
                        className={`step-title font-headline-md text-sm sm:text-[17px] uppercase mb-1 transition-colors duration-300 ${
                          isActive ? 'text-on-surface' : 'text-text-muted/60'
                        }`}
                      >
                        {stepItem.title}
                      </h3>

                      {/* Step Description */}
                      <p
                        className={`step-desc font-body-sm text-xs leading-relaxed transition-colors duration-300 max-w-xs ${
                          isActive ? 'text-text-muted' : 'text-text-muted/40'
                        }`}
                      >
                        {stepItem.description}
                      </p>
                    </div>
                  </Magnetic>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
