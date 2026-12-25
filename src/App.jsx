import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Header from './components/Header';
import Hero from './components/Hero';
import TrustedBy from './components/TrustedBy';
import Metrics from './components/Metrics';
import BoxAssembly from './components/BoxAssembly';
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

export default function App() {
  const [isStartProjectOpen, setIsStartProjectOpen] = useState(false);
  const [projectInitialCategory, setProjectInitialCategory] = useState('Custom Boxes');
  const [legalTopic, setLegalTopic] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  const nextSectionRef = useRef(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });

    const nextSection = nextSectionRef.current;
    if (!nextSection) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      // Stagger the 4 metric cards upward as they enter
      const metricCards = nextSection.querySelectorAll('[data-metric-card]');
      if (metricCards.length > 0) {
        gsap.fromTo(
          metricCards,
          { y: 36, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            stagger: 0.08,
            duration: 0.55,
            force3D: true,
            ease: 'power3.out',
            immediateRender: false,
            scrollTrigger: {
              trigger: nextSection,
              start: 'top 85%',
              fastScrollEnd: true,
              toggleActions: 'play none none reverse',
            },
          }
        );
      }
    });

    return () => ctx.revert();
  }, []);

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
    <div className="bg-surface-black min-h-screen text-on-surface antialiased selection:bg-primary-container selection:text-pure-white flex flex-col w-full overflow-x-clip">
      {/* Fixed Header */}
      <Header onOpenStartProject={() => handleOpenStartProject('Custom Boxes')} />

      {/* Main Content */}
      <main className="w-full bg-surface-black flex-1 overflow-x-clip">
        <div className="flex flex-col w-full overflow-x-clip">
          {/* 100vw x 100vh Scroll-Scrubbed Landing Hero */}
          <Hero onOpenStartProject={() => handleOpenStartProject('Custom Boxes')} />

          {/* Sliding Sheet (Customer Marquee, Metrics & Everything Below) */}
          <div
            ref={nextSectionRef}
            className="relative z-[2] bg-surface-black rounded-t-[28px] border-t border-border-subtle transform-gpu overflow-x-clip"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-10 inset-x-0 h-10 bg-gradient-to-t from-black/15 to-transparent"
            />
            {/* 2. Moving Customer Marquee */}
            <TrustedBy />

            {/* 3. Key Metrics Bar */}
            <Metrics />

            {/* 6. What We Do */}
            <WhatWeDo onSelectCapability={handleSelectCapability} />

            {/* 6.5. Interactive 3D Box Customizer */}
            <BoxCustomizer onRequestQuote={(summary) => handleOpenStartProject(summary)} />

            {/* 8. Our Process */}
            <Process />

            {/* Horizontal Ticker Strip */}
            <TickerStrip onActionClick={() => handleOpenStartProject('Custom Boxes')} />

            {/* 9. Contact / Brief / RMK Club CTA */}
            <ContactCta
              onOpenStartProject={() => handleOpenStartProject('Insane Idea Brief')}
              onShowToast={(msg) => setToastMessage(msg)}
            />

            {/* 10. Scroll-Driven Exploded -> United Box Assembly (Above Footer) */}
            <BoxAssembly onOpenStartProject={() => handleOpenStartProject('Custom Boxes')} />
          </div>
        </div>
      </main>

      {/* Footer */}
      <Footer onOpenLegal={(topic) => setLegalTopic(topic)} />

      {/* Floating CTA Button */}
      <FloatingCta onClick={() => handleOpenStartProject('Custom Boxes')} />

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
