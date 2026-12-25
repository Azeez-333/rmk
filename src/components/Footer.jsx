import React from 'react';
import { BRAND_INFO } from '../constants/data';
import { Magnetic } from './Magnetic';

export default function Footer({ onOpenLegal }) {
  const scrollToSection = (e, sectionId) => {
    e.preventDefault();
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="w-full bg-surface-charcoal border-t border-secondary/30">
      <div className="w-full px-margin-mobile lg:px-margin pt-space-2xl pb-space-2xl">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-gutter">
          {/* Brand Info */}
          <Magnetic strength={0.14} scale={1.01} maxOffset={5} className="max-w-xl">
            <div className="space-y-space-sm">
              <a
                href="#home"
                onClick={(e) => scrollToSection(e, 'home')}
                className="flex items-baseline font-headline-md text-headline-md tracking-tight text-on-surface uppercase select-none group"
              >
                <span className="font-black text-on-surface group-hover:text-secondary transition-colors">
                  {BRAND_INFO.name}
                </span>
                <span className="w-1.5 h-1.5 bg-secondary inline-block ml-0.5"></span>
              </a>
              <p className="font-body-lg text-body-lg text-on-surface">
                {BRAND_INFO.tagline}.
              </p>
              <p className="font-body-sm text-body-sm text-text-muted">
                Customization-led printing &amp; packaging with boxes, paper bags, and premium
                finishes delivered on time across Chennai and local regions.
              </p>
            </div>
          </Magnetic>

          <div className="font-label-uppercase text-label-uppercase text-secondary flex items-center gap-space-sm shrink-0">
            {BRAND_INFO.resolutionSpec}
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="w-full border-t border-border-subtle bg-surface-black py-space-lg px-margin-mobile lg:px-margin">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-space-md font-body-sm text-body-sm text-text-muted">
          <div className="flex items-center gap-space-md flex-wrap">
            <span className="text-on-surface">{BRAND_INFO.copyright}</span>
            <button
              onClick={() => onOpenLegal && onOpenLegal('privacy')}
              className="hover:text-primary-container transition-colors cursor-pointer"
            >
              PRIVACY POLICY
            </button>
            <span className="text-border-strong">/</span>
            <button
              onClick={() => onOpenLegal && onOpenLegal('terms')}
              className="hover:text-primary-container transition-colors cursor-pointer"
            >
              TERMS OF SERVICE
            </button>
          </div>
          <div className="flex items-center gap-2 font-label-uppercase text-xs tracking-widest flex-wrap">
            {['INSTAGRAM', 'LINKEDIN', 'DRIBBBLE', 'BEHANCE'].map((net) => (
              <a
                key={net}
                className="px-3 py-1 rounded-full border border-border-strong text-text-muted hover:text-pure-white hover:border-primary-container hover:bg-primary-container transition-all duration-300 ease-out hover:translate-x-1"
                href={`https://${net.toLowerCase()}.com`}
                target="_blank"
                rel="noreferrer"
              >
                {net}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

