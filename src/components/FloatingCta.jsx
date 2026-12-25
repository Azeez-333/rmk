import React from 'react';
import { Magnetic } from './Magnetic';

export default function FloatingCta({ onClick }) {
  return (
    <div className="fixed bottom-4 right-3 sm:bottom-6 sm:right-6 z-40">
      <Magnetic>
        <button
          onClick={onClick}
          className="inline-flex items-center gap-2 px-4 py-2 sm:px-6 sm:py-3 rounded-full bg-surface-card/95 backdrop-blur-md border border-primary-container text-on-surface font-button-text text-[11px] sm:text-xs uppercase tracking-wider shadow-2xl transition-colors duration-300 ease-out hover:bg-primary-container hover:text-pure-white cursor-pointer active:scale-95 group"
        >
          <span>START PROJECT</span>
          <span className="material-symbols-outlined text-[14px] sm:text-[16px] group-hover:translate-x-1 transition-transform">
            arrow_forward
          </span>
        </button>
      </Magnetic>
    </div>
  );
}
