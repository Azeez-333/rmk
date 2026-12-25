import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Header from './components/Header';
import Hero from './components/Hero';
import TrustedBy from './components/TrustedBy';
import Metrics from './components/Metrics';
import WhatWeDo from './components/WhatWeDo';
import BoxCustomizer from './components/BoxCustomizer';
import Process from './components/Process';
import TickerStrip from './components/TickerStrip';
import ContactCta from './components/ContactCta';
import Footer from './components/Footer';
import FloatingCta from './components/FloatingCta';
import StartProjectModal from './components/StartProjectModal';
import LegalModal from './components/LegalModal';
import Toast from './components/Toast';

// Only 3D Studio and Enquiry are separate pages; Services & Process stay on Home
const VALID_PAGES = new Set(['home', '3d-studio', 'enquiry']);

function getInitialPage() {
  if (typeof window === 'undefined') return 'home';
  const hash = window.location.hash.replace(/^#\/?/, '');
  return VALID_PAGES.has(hash) ? hash : 'home';
}

export default function App() {
  const [activePage, setActivePage] = useState(getInitialPage);
  const [isStartProjectOpen, setIsStartProjectOpen] = useState(false);
  const [projectInitialCategory, setProjectInitialCategory] = useState('Custom Boxes');
  const [legalTopic, setLegalTopic] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  const nextSectionRef = useRef(null);

  useEffect(() => {
    const onHashChange = () => {
      setActivePage(getInitialPage());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTo = (page, sectionId = null) => {
    const target = VALID_PAGES.has(page) ? page : 'home';
    setActivePage(target);
    window.history.replaceState(null, '', target === 'home' ? '#home' : `#${target}`);

    if (sectionId) {
      requestAnimationFrame(() => {
        setTimeout(() => {
          const el = document.getElementById(sectionId);
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }, 60);
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    if (activePage !== 'home') return;

    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });

    const nextSection = nextSectionRef.current;
    if (!nextSection) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const revealSections = nextSection.querySelectorAll('[data-scroll-reveal]');
      revealSections.forEach((sectionEl) => {
        gsap.fromTo(
          sectionEl,
          { y: 28, opacity: 0.25 },
          {
            y: 0,
            opacity: 1,
            duration: 0.5,
            force3D: true,
            ease: 'power2.out',
            immediateRender: false,
            scrollTrigger: {
              trigger: sectionEl,
              start: 'top 98%',
              fastScrollEnd: true,
              once: true,
            },
          }
        );
      });

      const metricCards = nextSection.querySelectorAll('[data-metric-card]');
      if (metricCards.length > 0) {
        gsap.fromTo(
          metricCards,
          { y: 28, opacity: 0.25 },
          {
            y: 0,
            opacity: 1,
            stagger: 0.06,
            duration: 0.5,
            force3D: true,
            ease: 'power2.out',
            immediateRender: false,
            scrollTrigger: {
              trigger: metricCards[0],
              start: 'top 98%',
              fastScrollEnd: true,
              once: true,
            },
          }
        );
      }
    });

    return () => ctx.revert();
  }, [activePage]);

  const handleOpenStartProject = (category = 'Custom Boxes') => {
    setProjectInitialCategory(category);
    setIsStartProjectOpen(true);
  };

  const handleSelectCapability = (cap) => {
    handleOpenStartProject(cap.title);
  };

  const handleQuoteSubmitted = (data) => {
    setToastMessage(
      `Brief Received for "${data.category}" (${data.volume} units). Technical review initiated for ${data.email}!`
    );
  };

  return (
    <div className="min-h-screen text-on-surface antialiased selection:bg-primary-container selection:text-pure-white flex flex-col w-full overflow-x-clip">
      {/* Fixed Floating Pill Header */}
      <Header
        activePage={activePage}
        onNavigate={navigateTo}
        onOpenStartProject={() => handleOpenStartProject('Custom Boxes')}
      />

      {/* Main Content */}
      <main className="w-full flex-1 overflow-x-clip">
        {activePage === 'home' && (
          <div className="flex flex-col w-full overflow-x-clip">
            {/* 100vw x 100dvh Scroll-Scrubbed Landing Hero */}
            <Hero
              onOpenStartProject={() => handleOpenStartProject('Custom Boxes')}
              onOpenEnquiry={() => navigateTo('enquiry')}
            />

            {/* Following Sections (curtain slides smoothly upward over sticky Hero) */}
            <div
              ref={nextSectionRef}
              className="relative z-10 bg-[#FAF8F5] rmk-mesh-bg overflow-x-clip shadow-[0_-18px_40px_rgba(59,2,4,0.08)]"
            >
              <div data-scroll-reveal>
                <TrustedBy />
              </div>
              <Metrics />
              <div data-scroll-reveal>
                <WhatWeDo onSelectCapability={handleSelectCapability} />
              </div>
              <div data-scroll-reveal>
                <Process />
              </div>
              <div data-scroll-reveal>
                <TickerStrip onActionClick={() => navigateTo('3d-studio')} />
              </div>
            </div>
          </div>
        )}

        {activePage === '3d-studio' && (
          <div className="pt-20 sm:pt-24">
            <BoxCustomizer onRequestQuote={(summary) => handleOpenStartProject(summary)} />
          </div>
        )}

        {activePage === 'enquiry' && (
          <div className="pt-20 sm:pt-24">
            <ContactCta
              onOpenStartProject={() => handleOpenStartProject('Custom Packaging Enquiry')}
              onShowToast={(msg) => setToastMessage(msg)}
            />
          </div>
        )}
      </main>

      {/* Footer */}
      <Footer onOpenLegal={(topic) => setLegalTopic(topic)} />

      {/* Floating CTA Button */}
      <FloatingCta onClick={() => navigateTo('enquiry')} />

      {/* Modals & Overlays */}
      <StartProjectModal
        isOpen={isStartProjectOpen}
        initialCategory={projectInitialCategory}
        onClose={() => setIsStartProjectOpen(false)}
        onQuoteSubmitted={handleQuoteSubmitted}
      />

      <LegalModal topic={legalTopic} onClose={() => setLegalTopic(null)} />

      {/* Notifications */}
      <Toast message={toastMessage} onClose={() => setToastMessage('')} />
    </div>
  );
}
