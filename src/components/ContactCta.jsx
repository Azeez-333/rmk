import React, { useState } from 'react';
import { BRAND_INFO } from '../constants/data';
import CustomSelect from './CustomSelect';
import { Magnetic } from './Magnetic';

const ORDER_PROFILE_OPTIONS = [
  { value: 'pilot', label: 'Small Business Orders' },
  { value: 'growth', label: 'Corporate Orders' },
  { value: 'enterprise', label: 'Custom Packaging Projects' },
  { value: 'gifting', label: 'Premium Packaging (Events & Hotels)' },
];

export default function ContactCta({ onOpenStartProject, onShowToast }) {
  const [email, setEmail] = useState('');
  const [volume, setVolume] = useState('pilot');
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email) return;

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitted(true);
      if (onShowToast) {
        onShowToast(`Subscribed! Welcome to RMK CLUB (${email}). Die-line checklist sent.`);
      }
      setEmail('');
    }, 600);
  };

  return (
    <section
      id="contact"
      className="w-full bg-transparent py-space-3xl px-margin-mobile lg:px-margin scroll-mt-24"
    >
      <div id="brief" className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-gutter">
        {/* Left: Quote / Brief Callout */}
        <Magnetic strength={0.1} scale={1.01} maxOffset={5} className="lg:col-span-7">
          <div className="h-full bg-primary-container p-5 sm:p-8 lg:p-space-xl text-pure-white flex flex-col justify-between shadow-2xl relative overflow-hidden rounded-3xl">
          <div className="relative z-10">
            <div className="inline-block px-3 py-1 rounded-full bg-pure-white/15 text-pure-white font-label-uppercase text-xs tracking-widest uppercase mb-space-sm">
              CORPORATE · EVENTS · HOTELS
            </div>
            <h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg font-black uppercase tracking-tight leading-none mb-space-md">
              CUSTOM PRINTING &amp;
              <br />
              PACKAGING.
            </h2>
            <p className="font-body-md text-sm sm:text-base text-pure-white/90 max-w-lg mb-space-xl leading-relaxed">
              Boxes, paper bags, and premium packaging tailored to your exact size and
              specifications. Designed to your specs, produced with quality, and delivered on time
              across Chennai and local regions.
            </p>
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <Magnetic className="w-full sm:w-auto">
                <button
                  onClick={onOpenStartProject}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#3B0204] text-pure-white font-button-text text-xs sm:text-sm uppercase tracking-widest transition-all duration-300 ease-out hover:bg-pure-white hover:text-[#3B0204] cursor-pointer active:scale-95 shadow-xl group"
                >
                  <span>REQUEST A QUOTE</span>
                  <span className="material-symbols-outlined text-[16px] group-hover:translate-x-1 transition-transform">
                    arrow_forward
                  </span>
                </button>
              </Magnetic>
              <Magnetic className="w-full sm:w-auto">
                <a
                  href="#quote"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-pure-white/15 border border-pure-white/30 text-pure-white font-button-text text-xs sm:text-sm uppercase tracking-widest transition-all duration-300 ease-out hover:bg-pure-white hover:text-[#3B0204] cursor-pointer group"
                >
                  <span>WHATSAPP RMK</span>
                  <span className="material-symbols-outlined text-[16px] group-hover:translate-x-1 transition-transform">
                    chat
                  </span>
                </a>
              </Magnetic>
            </div>
          </div>
          <div className="mt-space-2xl pt-space-md border-t border-pure-white/20 flex flex-wrap items-center justify-between gap-3 text-pure-white/85 font-label-uppercase text-xs">
            <a
              href={BRAND_INFO.locationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-pure-white transition-colors group"
            >
              <span className="material-symbols-outlined text-[15px]">location_on</span>
              <span>{BRAND_INFO.locationName} · VIEW MAP</span>
              <span className="material-symbols-outlined text-[14px] group-hover:translate-x-0.5 transition-transform">
                arrow_outward
              </span>
            </a>
            <span>ON-TIME DELIVERY</span>
          </div>
          </div>
        </Magnetic>

        {/* Right: Quick Enquiry Block */}
        <div
          id="quote"
          className="lg:col-span-5 bg-surface-charcoal border border-border-subtle p-5 sm:p-8 lg:p-space-xl flex flex-col justify-between rounded-3xl"
        >
          <div>
            <div className="flex items-center gap-space-xs mb-space-md">
              <div className="w-8 h-8 rounded-full bg-primary-container flex items-center justify-center text-pure-white">
                <span className="material-symbols-outlined text-[18px]">mark_email_read</span>
              </div>
              <span className="font-label-uppercase text-xs text-text-muted uppercase">
                NEWSLETTER
              </span>
            </div>
            <h3 className="font-headline-md text-headline-md text-on-surface uppercase mb-space-xs">
              QUICK <span className="text-primary-container font-black">ENQUIRY</span>
            </h3>
            <p className="font-body-sm text-sm text-text-muted mb-space-xl">
              Share your company email and order profile for custom boxes, paper bags, and printing solutions.
            </p>

            {/* Email Input & Submit Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block font-label-uppercase text-xs text-text-muted uppercase mb-1.5">
                  Company Email
                </label>
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-[50px] bg-surface-container-lowest border border-border-strong rounded-xl px-4 text-on-surface placeholder-text-muted/60 focus:outline-none focus:border-primary-container text-sm transition-colors"
                  placeholder="founder@yourbrand.com"
                  required
                  type="email"
                />
              </div>

              <div>
                <label className="block font-label-uppercase text-xs text-text-muted uppercase mb-1.5">
                  Order Profile
                </label>
                <CustomSelect
                  value={volume}
                  onChange={setVolume}
                  options={ORDER_PROFILE_OPTIONS}
                  buttonClassName="h-[50px] px-4 text-sm"
                />
              </div>

              <Magnetic strength={0.25} scale={1.02} maxOffset={5} className="w-full">
                <button
                  disabled={isSubmitting}
                  className="w-full h-[50px] rounded-full bg-primary-container text-pure-white font-button-text text-xs sm:text-sm uppercase tracking-wider transition-colors duration-300 ease-out hover:bg-[#3B0204] flex items-center justify-center gap-2 cursor-pointer active:scale-95 disabled:opacity-50 shadow-lg shadow-primary-container/20 group"
                  type="submit"
                >
                  <span>{isSubmitting ? 'TRANSMITTING...' : 'GET IN TOUCH'}</span>
                  <span className="material-symbols-outlined text-[18px] group-hover:translate-x-1 transition-transform">
                    arrow_forward
                  </span>
                </button>
              </Magnetic>
            </form>

            {submitted && (
              <div className="mt-3 p-3 bg-primary-container/10 border border-primary-container rounded-xl text-xs text-on-surface font-mono animate-fadeIn">
                ✓ SUBMISSION CONFIRMED — High-priority dieline guide dispatched.
              </div>
            )}
          </div>

          <div className="mt-space-lg text-text-muted font-label-uppercase text-xs">
            NO SPAM • DIE-LINE CHECKLIST INCLUDED
          </div>
        </div>
      </div>
    </section>
  );
}
