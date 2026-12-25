import React, { useEffect, useRef, useState } from 'react';

/**
 * Custom-styled dropdown matching the RMK Enterprises palette (#FFFFFF, #C28E42, #3B0204, #E51C23).
 */
export default function CustomSelect({
  value,
  onChange,
  options,
  className = '',
  buttonClassName = 'h-[50px] px-4 text-sm',
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  const selectedOption = options.find((opt) => opt.value === value) || options[0];

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full bg-pure-white border rounded-xl text-left text-on-surface flex items-center justify-between gap-2 transition-all duration-200 cursor-pointer ${
          isOpen
            ? 'border-primary-container ring-2 ring-primary-container/15'
            : 'border-border-strong hover:border-secondary'
        } ${buttonClassName}`}
      >
        <span className="truncate font-medium">{selectedOption?.label}</span>
        <span
          className={`material-symbols-outlined text-[18px] text-secondary transition-transform duration-200 shrink-0 ${
            isOpen ? 'rotate-180 text-primary-container' : ''
          }`}
        >
          expand_more
        </span>
      </button>

      {isOpen && (
        <ul
          role="listbox"
          className="absolute left-0 right-0 mt-1.5 z-50 bg-pure-white border border-secondary/60 rounded-2xl p-1.5 shadow-[0_18px_40px_rgba(59,2,4,0.16)] max-h-60 overflow-y-auto"
        >
          {options.map((option) => {
            const isSelected = option.value === value;
            return (
              <li key={option.value} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(option.value);
                    setIsOpen(false);
                  }}
                  className={`w-full px-3.5 py-2.5 rounded-xl text-left text-xs sm:text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-primary-container/10 text-primary-container font-semibold'
                      : 'text-on-surface hover:bg-[#FAF8F5]'
                  }`}
                >
                  <span className="truncate">{option.label}</span>
                  {isSelected && (
                    <span className="material-symbols-outlined text-[16px] text-primary-container shrink-0">
                      check
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
