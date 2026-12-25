import React from 'react';
import { CAPABILITIES, SERVICE_CATALOG } from '../constants/data';
import { Magnetic } from './Magnetic';

export default function WhatWeDo({ onSelectCapability }) {
  return (
    <section
      id="what-we-do"
      className="w-full bg-transparent py-space-3xl px-margin-mobile lg:px-margin border-b border-white/30 scroll-mt-24"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-space-2xl gap-space-md">
          <div>
            <span className="inline-block px-4 py-1.5 rounded-full bg-surface-charcoal border border-secondary/40 text-secondary font-label-uppercase text-xs tracking-widest uppercase mb-1">
              CORE CAPABILITIES
            </span>
            <h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface uppercase tracking-tight mt-1">
              WHAT WE DO
            </h2>
          </div>
          <p className="font-body-md text-sm sm:text-base text-text-muted max-w-md">
            Industrial machinery combined with haute-couture packaging execution across five core product formats.
          </p>
        </div>

        {/* 5 Vertical Visual Cards (Horizontal snap-scroll on mobile/tablet, 5-column grid on desktop) */}
        <div className="flex lg:grid lg:grid-cols-5 overflow-x-auto snap-x snap-mandatory gap-3.5 sm:gap-space-md pb-2 -mx-4 px-4 lg:mx-0 lg:px-0">
          {CAPABILITIES.map((item) => (
            <Magnetic
              key={item.id}
              strength={0.16}
              scale={1.02}
              maxOffset={7}
              className="shrink-0 w-[68vw] sm:w-[250px] lg:w-auto snap-start"
            >
              <div
                onClick={() => onSelectCapability && onSelectCapability(item)}
                className="relative h-[300px] sm:h-[360px] lg:h-[420px] bg-[#3B0204] border border-border-subtle rounded-2xl overflow-hidden group hover:border-secondary/80 transition-all duration-300 flex flex-col justify-end p-space-md cursor-pointer shadow-lg hover:shadow-secondary/10"
              >
                {/* Background Photography with Light Bottom Scrim */}
                <div className="absolute inset-0 z-0">
                  <img
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 opacity-95 group-hover:opacity-100"
                    alt={item.title}
                    src={item.image}
                    loading="eager"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-[#3B0204]/85 via-[#3B0204]/35 to-transparent"></div>
                </div>

                {/* Content overlay */}
                <div className="relative z-10 transition-transform duration-300 group-hover:-translate-y-1">
                  <div className="w-9 h-9 rounded-xl bg-black/75 backdrop-blur-sm border border-white/20 flex items-center justify-center text-pure-white mb-space-sm group-hover:border-primary-container group-hover:text-primary-container transition-colors">
                    <span className="material-symbols-outlined text-[18px]">{item.icon}</span>
                  </div>
                  <h3 className="font-headline-md text-headline-md text-[18px] text-pure-white uppercase mb-1">
                    {item.title}
                  </h3>
                  <p className="font-body-sm text-xs sm:text-sm text-white/80 group-hover:text-pure-white transition-colors">
                    {item.description}
                  </p>
                  <div className="mt-3 opacity-0 group-hover:opacity-100 transition-opacity font-label-uppercase text-xs text-primary-container flex items-center gap-1">
                    <span>DISCOVER FORMAT</span>
                    <span className="material-symbols-outlined text-xs">arrow_forward</span>
                  </div>
                </div>
              </div>
            </Magnetic>
          ))}
        </div>

        {/* Complete Text-Only Service Directory with Magnetic Hover */}
        <div className="mt-space-2xl grid grid-cols-1 lg:grid-cols-3 gap-gutter">
          {SERVICE_CATALOG.map((category) => (
            <div
              key={category.code}
              className="bg-surface-charcoal border border-border-subtle rounded-2xl p-5 sm:p-space-lg flex flex-col gap-3 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between border-b border-border-subtle pb-3">
                <span className={`font-label-uppercase text-xs tracking-widest font-bold ${category.accent}`}>
                  {category.code} · {category.group}
                </span>
                <span className="font-label-uppercase text-[10px] text-text-muted">
                  {category.items.length} SERVICES
                </span>
              </div>

              <ul className="flex flex-col gap-1.5">
                {category.items.map((service) => (
                  <li key={service.name}>
                    <Magnetic strength={0.2} scale={1.015} maxOffset={6}>
                      <button
                        type="button"
                        onClick={() =>
                          onSelectCapability && onSelectCapability({ title: service.name })
                        }
                        className="w-full text-left group flex items-start justify-between gap-3 p-3 rounded-xl border border-transparent hover:border-border-subtle hover:bg-surface-black transition-colors cursor-pointer"
                      >
                        <div>
                          <span className="font-headline-md text-sm text-on-surface uppercase group-hover:text-primary-container transition-colors block">
                            {service.name}
                          </span>
                          <span className="font-body-sm text-xs text-text-muted leading-snug block mt-0.5">
                            {service.desc}
                          </span>
                        </div>
                        <span className="material-symbols-outlined text-sm text-text-muted group-hover:text-primary-container group-hover:translate-x-1 transition-all shrink-0 mt-0.5">
                          arrow_forward
                        </span>
                      </button>
                    </Magnetic>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
