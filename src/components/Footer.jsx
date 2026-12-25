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
    <footer className="w-full bg-white/45 backdrop-blur-md border-t border-secondary/35">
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

          <div className="w-full md:w-[340px] flex flex-col items-start md:items-end gap-3 shrink-0">
            {/* Interactive Google Maps Preview Card synced with website design */}
            <Magnetic strength={0.12} scale={1.01} maxOffset={4} className="w-full">
              <a
                href={BRAND_INFO.locationUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open R.M.K Enterprises location in Google Maps"
                className="group relative block w-full h-[170px] rounded-2xl overflow-hidden bg-pure-white border border-secondary/50 hover:border-primary-container shadow-md hover:shadow-xl transition-all duration-300"
              >
                <iframe
                  title="R.M.K Enterprises Location Map"
                  src="https://maps.google.com/maps?q=R.M.K+Enterprises,+Chella+Pillayar+Koil+St,+Triplicane,+Chennai&t=&z=16&ie=UTF8&iwloc=&output=embed"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="w-full h-full border-0 pointer-events-none"
                />

                {/* Bottom Info Pill Overlay */}
                <div className="absolute inset-x-2.5 bottom-2.5 z-10 flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-pure-white/95 backdrop-blur-sm border border-secondary/40 shadow-sm">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-7 h-7 rounded-lg bg-primary-container/10 border border-primary-container/25 flex items-center justify-center text-primary-container shrink-0">
                      <span className="material-symbols-outlined text-[16px]">location_on</span>
                    </span>
                    <div className="min-w-0">
                      <p className="font-headline-md text-xs text-on-surface font-bold uppercase truncate">
                        R.M.K ENTERPRISES
                      </p>
                      <p className="font-body-sm text-[10px] text-text-muted truncate">
                        Triplicane, Chennai · Open Maps
                      </p>
                    </div>
                  </div>
                  <span className="material-symbols-outlined text-[16px] text-primary-container group-hover:translate-x-0.5 transition-transform shrink-0">
                    arrow_outward
                  </span>
                </div>
              </a>
            </Magnetic>

            <div className="font-label-uppercase text-label-uppercase text-secondary flex items-center gap-space-sm">
              {BRAND_INFO.resolutionSpec}
            </div>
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

