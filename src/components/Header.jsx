import React, { useState, useEffect, useRef } from 'react';
import { BRAND_INFO, NAV_LINKS } from '../constants/data';
import { Magnetic } from './Magnetic';

export default function Header({ activePage = 'home', onNavigate, onOpenStartProject }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const progressBarRef = useRef(null);

  useEffect(() => {
    let rafId = null;

    const updateScroll = () => {
      rafId = null;
      const y = window.scrollY;
      setScrolled(y > 24);

      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, (y / maxScroll) * 100));
      if (progressBarRef.current) {
        progressBarRef.current.style.width = `${pct.toFixed(2)}%`;
      }
    };

    const handleScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateScroll);
      }
    };

    updateScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const handleNavClick = (e, link) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    if (onNavigate) {
      if (typeof link === 'string') {
        onNavigate(link);
      } else if (link.type === 'section') {
        onNavigate('home', link.id);
      } else {
        onNavigate(link.id);
      }
    }
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 pt-3 px-3 sm:px-5 pointer-events-none">
        {/* Feliz Carz-style Floating Glass Pill Navbar */}
        <div
          className={`pointer-events-auto relative max-w-[1040px] mx-auto rounded-full px-3.5 sm:px-5 py-2 flex items-center justify-between gap-2 sm:gap-4 overflow-hidden transition-all duration-300 backdrop-blur-md ${
            scrolled
              ? 'bg-pure-white/95 border border-secondary/50 shadow-[0_14px_36px_rgba(59,2,4,0.14)]'
              : 'bg-pure-white/88 border border-border-subtle shadow-[0_8px_24px_rgba(59,2,4,0.08)]'
          }`}
        >
          {/* RMK Logo */}
          <Magnetic strength={0.32} scale={1.04} maxOffset={6}>
            <a
              href="#home"
              onClick={(e) => handleNavClick(e, 'home')}
              className="flex items-center gap-2 font-headline-md text-lg sm:text-xl tracking-tight text-on-surface uppercase select-none group shrink-0 pl-1"
            >
              <span className="font-black text-on-surface group-hover:text-primary-container transition-colors">
                {BRAND_INFO.name}
              </span>
              <span className="w-2 h-2 rounded-full bg-primary-container inline-block group-hover:scale-125 transition-transform"></span>
              <span className="hidden sm:inline-block text-[10px] font-label-uppercase tracking-[0.18em] text-secondary font-semibold border-l border-border-strong pl-2">
                ENTERPRISES
              </span>
            </a>
          </Magnetic>

          {/* Desktop Navigation */}
          <nav
            className="hidden xl:flex items-center gap-1 font-button-text text-[11px] uppercase tracking-[0.09em] whitespace-nowrap"
            aria-label="Primary navigation"
          >
            <Magnetic strength={0.38} scale={1.04} maxOffset={5}>
              <a
                href="#home"
                onClick={(e) => handleNavClick(e, 'home')}
                className={`inline-flex items-center px-3 py-1.5 rounded-full transition-colors cursor-pointer ${
                  activePage === 'home'
                    ? 'bg-primary-container/10 text-primary-container font-bold'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-card'
                }`}
              >
                HOME
              </a>
            </Magnetic>
            {NAV_LINKS.map((link) => {
              const isActive = link.type === 'page' && activePage === link.id;
              return (
                <Magnetic key={link.id} strength={0.38} scale={1.04} maxOffset={5}>
                  <a
                    href={link.href}
                    onClick={(e) => handleNavClick(e, link)}
                    className={`inline-flex items-center px-3 py-1.5 rounded-full transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-primary-container/10 text-primary-container font-bold'
                        : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-card'
                    }`}
                  >
                    {link.label}
                  </a>
                </Magnetic>
              );
            })}
          </nav>

          {/* Action Buttons */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <Magnetic strength={0.4} scale={1.04} maxOffset={6}>
              <button
                onClick={onOpenStartProject}
                className="hidden sm:inline-flex items-center justify-center gap-1 px-4 py-1.5 rounded-full bg-primary-container text-pure-white font-button-text text-[11px] font-semibold uppercase tracking-wider hover:bg-[#3B0204] transition-colors cursor-pointer shadow-md shadow-primary-container/20 active:scale-95 whitespace-nowrap"
              >
                <span>REQUEST QUOTE</span>
                <span className="material-symbols-outlined text-[14px]">arrow_outward</span>
              </button>
            </Magnetic>

            {/* Mobile Menu Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="xl:hidden w-8 h-8 rounded-full flex items-center justify-center text-on-surface hover:text-primary-container hover:bg-surface-card focus:outline-none transition-colors"
              aria-label="Toggle navigation"
            >
              <span className="material-symbols-outlined text-[20px]">
                {mobileMenuOpen ? 'close' : 'menu'}
              </span>
            </button>
          </div>

          {/* Scroll Progress Hairline inside Pill */}
          <div
            ref={progressBarRef}
            aria-hidden="true"
            className="absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-primary-container via-secondary to-primary-container pointer-events-none"
            style={{ width: '0%' }}
          />
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="pointer-events-auto xl:hidden max-w-[1040px] mx-auto mt-2 bg-pure-white/95 backdrop-blur-lg border border-border-strong rounded-3xl px-5 py-5 shadow-2xl">
            <nav className="flex flex-col space-y-2 font-button-text text-button-text uppercase tracking-wider">
              <a
                href="#home"
                onClick={(e) => handleNavClick(e, 'home')}
                className={`py-2 px-3 rounded-xl transition-colors ${
                  activePage === 'home'
                    ? 'text-primary-container bg-primary-container/10 font-bold'
                    : 'text-on-surface hover:bg-surface-card'
                }`}
              >
                HOME
              </a>
              {NAV_LINKS.map((link) => {
                const isActive = link.type === 'page' && activePage === link.id;
                return (
                  <a
                    key={link.id}
                    href={link.href}
                    onClick={(e) => handleNavClick(e, link)}
                    className={`py-2 px-3 rounded-xl transition-colors ${
                      isActive
                        ? 'text-primary-container bg-primary-container/10 font-bold'
                        : 'text-on-surface hover:bg-surface-card'
                    }`}
                  >
                    {link.label}
                  </a>
                );
              })}
              <div className="pt-3 border-t border-border-subtle flex flex-col gap-2">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenStartProject();
                  }}
                  className="w-full py-3 rounded-full bg-primary-container text-pure-white font-button-text uppercase text-center text-xs tracking-wider shadow-lg cursor-pointer"
                >
                  REQUEST A QUOTE
                </button>
              </div>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
