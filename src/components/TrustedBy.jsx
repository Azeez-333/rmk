import React from 'react';
import { TRUSTED_BRANDS } from '../constants/data';
import { Magnetic } from './Magnetic';

export default function TrustedBy() {
  const marqueeBrands = [...TRUSTED_BRANDS, ...TRUSTED_BRANDS, ...TRUSTED_BRANDS];

  return (
    <section className="w-full bg-surface-charcoal border-y border-border-subtle py-7 sm:py-9 overflow-hidden select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-margin-mobile lg:px-margin mb-5 flex items-center justify-between">
        <span className="font-label-uppercase text-[11px] sm:text-xs tracking-widest text-secondary font-bold uppercase">
          OUR CUSTOMERS · CLIENT EXPERIENCE
        </span>
        <span className="hidden sm:inline-block font-label-uppercase text-[10px] tracking-widest text-text-muted uppercase">
          CHENNAI &amp; PAN-INDIA BRANDS
        </span>
      </div>

      {/* Left-to-Right Moving Customer Marquee with generous spacing */}
      <div className="w-full overflow-hidden py-1">
        <div className="animate-marquee-ltr items-center gap-5 sm:gap-8 whitespace-nowrap">
          {marqueeBrands.map((brand, idx) => (
            <Magnetic key={`${brand.name}-${idx}`} strength={0.2} scale={1.04} maxOffset={6}>
              <div className="px-6 py-3 rounded-full bg-pure-white border border-border-subtle hover:border-secondary/60 shadow-sm flex items-center gap-2.5 font-headline-md text-sm sm:text-base md:text-lg text-on-surface tracking-wider font-bold uppercase cursor-default transition-colors">
                <span className={`material-symbols-outlined text-[20px] ${brand.color} shrink-0`}>
                  {brand.icon}
                </span>
                <span>{brand.name}</span>
              </div>
            </Magnetic>
          ))}
        </div>
      </div>
    </section>
  );
}
