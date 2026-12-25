import React, { useEffect, useRef, useState } from 'react';
import { Magnetic } from './Magnetic';

const COLOR_PRESETS = [
  { name: 'Obsidian Black', hex: '#141416' },
  { name: 'RMK Crimson', hex: '#9e1b22' },
  { name: 'Royal Navy', hex: '#13263d' },
  { name: 'Kraft Natural', hex: '#9a744e' },
  { name: 'Ivory Cream', hex: '#e7dfd3' },
  { name: 'Emerald Green', hex: '#11382c' },
];

const EXTRA_SWATCHES = [
  '#0a0a0a',
  '#2c2c30',
  '#5c1418',
  '#4a2c1d',
  '#b8925a',
  '#d8cfc2',
  '#1d3557',
  '#2b4141',
];

const TEXTURES = [
  { id: 'matte', name: 'Soft Matte', className: 'tex-matte', desc: 'Velvet touch laminate' },
  { id: 'kraft', name: 'Kraft Grain', className: 'tex-kraft', desc: 'Uncoated 350 GSM fiber' },
  { id: 'linen', name: 'Linen Weave', className: 'tex-linen', desc: 'Embossed cloth texture' },
  { id: 'ribbed', name: 'Fluted Rib', className: 'tex-ribbed', desc: 'Tactile diagonal ridges' },
  { id: 'gloss', name: 'High Gloss', className: 'tex-gloss', desc: 'UV mirror lacquer' },
];

const FOIL_ACCENTS = [
  { id: 'gold', name: '24K Gold Foil', hex: '#eec068' },
  { id: 'crimson', name: 'Crimson Foil', hex: '#ff544e' },
  { id: 'silver', name: 'Chrome Silver', hex: '#d4d8df' },
  { id: 'blind', name: 'Blind Deboss', hex: 'rgba(255,255,255,0.22)' },
];

const THICKNESS_OPTIONS = [1.5, 2.0, 2.5, 3.0];

function isLightHex(hex) {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 165;
}

function hsvToHex(h, s, v) {
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  let r = 0;
  let g = 0;
  let b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];

  const toHex = (n) => Math.round((n + m) * 255).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function DimensionControl({ label, value, min, max, onChange }) {
  const [draft, setDraft] = useState(null);

  const commitValue = (raw) => {
    const parsed = Number.parseInt(raw ?? '', 10);
    if (!Number.isNaN(parsed)) {
      const clamped = Math.min(Math.max(parsed, min), max);
      onChange(clamped);
    }
    setDraft(null);
  };

  return (
    <div className="bg-surface-charcoal border border-border-subtle rounded-xl p-2.5 flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="font-label-uppercase text-[10px] text-text-muted tracking-wider">
          {label}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label={`Decrease ${label}`}
            onClick={() => {
              setDraft(null);
              onChange(Math.max(min, value - 10));
            }}
            className="w-6 h-6 rounded-md bg-surface-black border border-border-strong text-on-surface hover:border-primary-container text-xs font-bold flex items-center justify-center transition-colors"
          >
            −
          </button>
          <div className="flex items-baseline bg-surface-black border border-border-subtle rounded-md px-2 py-0.5">
            <input
              type="text"
              inputMode="numeric"
              aria-label={label}
              value={draft !== null ? draft : String(value)}
              onChange={(e) => setDraft(e.target.value.replace(/[^0-9]/g, ''))}
              onBlur={() => commitValue(draft)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitValue(draft);
              }}
              className="w-9 bg-transparent text-on-surface font-label-uppercase text-xs text-center focus:outline-none tabular-nums"
            />
            <span className="font-label-uppercase text-[9px] text-text-muted">mm</span>
          </div>
          <button
            type="button"
            aria-label={`Increase ${label}`}
            onClick={() => {
              setDraft(null);
              onChange(Math.min(max, value + 10));
            }}
            className="w-6 h-6 rounded-md bg-surface-black border border-border-strong text-on-surface hover:border-primary-container text-xs font-bold flex items-center justify-center transition-colors"
          >
            +
          </button>
        </div>
      </div>

      <input
        type="range"
        min={min}
        max={max}
        step={5}
        value={value}
        aria-label={`${label} slider`}
        onChange={(e) => {
          setDraft(null);
          onChange(Number(e.target.value));
        }}
        className="rmk-slider w-full"
      />
    </div>
  );
}

function CustomColorPopover({ color, onChange, onClose }) {
  const [hue, setHue] = useState(356);
  const [sv, setSv] = useState({ s: 0.7, v: 0.6 });
  const [hexDraft, setHexDraft] = useState(null);
  const padRef = useRef(null);
  const draggingPad = useRef(false);

  const updateFromPad = (clientX, clientY, currentHue = hue) => {
    const pad = padRef.current;
    if (!pad) return;
    const rect = pad.getBoundingClientRect();
    const s = Math.min(Math.max((clientX - rect.left) / rect.width, 0), 1);
    const v = Math.min(Math.max(1 - (clientY - rect.top) / rect.height, 0), 1);
    setSv({ s, v });
    setHexDraft(null);
    onChange(hsvToHex(currentHue, s, v));
  };

  const handleHueChange = (nextHue) => {
    setHue(nextHue);
    setHexDraft(null);
    onChange(hsvToHex(nextHue, sv.s, sv.v));
  };

  const handleHexInput = (val) => {
    setHexDraft(val);
    if (/^#[0-9a-fA-F]{6}$/.test(val)) {
      onChange(val.toLowerCase());
    }
  };

  return (
    <div className="mt-2.5 p-3 rounded-xl bg-surface-charcoal border border-border-strong shadow-2xl flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="font-label-uppercase text-[10px] text-secondary tracking-widest">
          CUSTOM BOARD COLOR
        </span>
        <button
          type="button"
          onClick={onClose}
          className="font-label-uppercase text-[10px] text-text-muted hover:text-on-surface px-2 py-0.5 rounded bg-surface-black border border-border-subtle"
        >
          DONE
        </button>
      </div>

      {/* 2D Saturation / Value Pad */}
      <div
        ref={padRef}
        onPointerDown={(e) => {
          draggingPad.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          updateFromPad(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (draggingPad.current) updateFromPad(e.clientX, e.clientY);
        }}
        onPointerUp={(e) => {
          draggingPad.current = false;
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
          }
        }}
        style={{ backgroundColor: `hsl(${hue}, 100%, 50%)` }}
        className="relative w-full h-28 rounded-lg overflow-hidden cursor-crosshair border border-border-strong touch-none"
      >
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(to right, #fff, transparent)' }}
        />
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(to top, #000, transparent)' }}
        />
        <div
          style={{
            left: `${sv.s * 100}%`,
            top: `${(1 - sv.v) * 100}%`,
            backgroundColor: color,
          }}
          className="absolute w-3.5 h-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-pure-white shadow pointer-events-none"
        />
      </div>

      {/* Hue Slider */}
      <input
        type="range"
        min={0}
        max={359}
        value={hue}
        aria-label="Color hue"
        onChange={(e) => handleHueChange(Number(e.target.value))}
        style={{
          background:
            'linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)',
        }}
        className="rmk-slider w-full h-2.5"
      />

      {/* Hex input + quick extra swatches */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {EXTRA_SWATCHES.map((sw) => (
            <button
              key={sw}
              type="button"
              aria-label={`Select ${sw}`}
              onClick={() => onChange(sw)}
              style={{ backgroundColor: sw }}
              className={`w-5 h-5 rounded-full border transition-transform ${
                color.toLowerCase() === sw
                  ? 'border-primary-container scale-110'
                  : 'border-border-strong hover:scale-105'
              }`}
            />
          ))}
        </div>
        <input
          type="text"
          maxLength={7}
          value={hexDraft !== null ? hexDraft : color}
          onChange={(e) => handleHexInput(e.target.value)}
          onBlur={() => setHexDraft(null)}
          aria-label="Hex color code"
          className="w-20 px-2 py-1 rounded-md bg-surface-black border border-border-strong text-on-surface font-label-uppercase text-[11px] text-center focus:outline-none focus:border-primary-container"
        />
      </div>
    </div>
  );
}

export default function BoxCustomizer({ onRequestQuote }) {
  const [boxColor, setBoxColor] = useState(COLOR_PRESETS[0].hex);
  const [isColorStudioOpen, setIsColorStudioOpen] = useState(false);
  const [texture, setTexture] = useState(TEXTURES[0]);
  const [foil, setFoil] = useState(FOIL_ACCENTS[0]);
  const [brandText, setBrandText] = useState('RMK STUDIO');

  const [widthMm, setWidthMm] = useState(240);
  const [depthMm, setDepthMm] = useState(200);
  const [heightMm, setHeightMm] = useState(150);
  const [thicknessMm, setThicknessMm] = useState(2.0);

  const [isLidOpen, setIsLidOpen] = useState(false);
  const [autoSpin, setAutoSpin] = useState(true);

  const [rotation, setRotation] = useState({ x: -22, y: 34 });
  const dragRef = useRef({ active: false, startX: 0, startY: 0, baseX: -22, baseY: 34 });

  useEffect(() => {
    if (!autoSpin) return;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let rafId = null;
    let last = performance.now();

    const step = (now) => {
      const dt = (now - last) / 1000;
      last = now;
      if (!dragRef.current.active) {
        setRotation((prev) => ({ ...prev, y: (prev.y + dt * 16) % 360 }));
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [autoSpin]);

  const handlePointerDown = (e) => {
    setAutoSpin(false);
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      baseX: rotation.x,
      baseY: rotation.y,
    };
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    const nextX = Math.max(-75, Math.min(20, dragRef.current.baseX - dy * 0.45));
    const nextY = dragRef.current.baseY + dx * 0.55;
    setRotation({ x: nextX, y: nextY });
  };

  const handlePointerUp = (e) => {
    if (dragRef.current.active) {
      dragRef.current.active = false;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    }
  };

  const maxDim = Math.max(widthMm, depthMm, heightMm, 1);
  const pxScale = maxDim > 250 ? 250 / maxDim : 1;
  const W = Math.round(widthMm * pxScale);
  const D = Math.round(depthMm * pxScale);
  const H = Math.round(heightMm * pxScale);
  const wallBorderPx = Math.max(1, Math.round(thicknessMm));

  const lightSurface = isLightHex(boxColor);
  const selectedPreset = COLOR_PRESETS.find((c) => c.hex.toLowerCase() === boxColor.toLowerCase());
  const colorLabel = selectedPreset ? selectedPreset.name : boxColor.toUpperCase();

  const handleQuote = () => {
    const summary = `3D Custom Box (${widthMm}×${depthMm}×${heightMm}mm, ${thicknessMm}mm board, ${colorLabel}, ${texture.name}, ${foil.name}${
      brandText.trim() ? `, "${brandText.trim()}"` : ''
    })`;
    onRequestQuote(summary);
  };

  const faceBaseStyle = {
    backgroundColor: boxColor,
    borderColor: lightSurface ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.14)',
    borderWidth: `${wallBorderPx}px`,
  };

  return (
    <section
      id="customizer"
      className="w-full bg-white/35 backdrop-blur-sm py-space-3xl px-margin-mobile lg:px-margin border-b border-white/30 scroll-mt-24"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-space-2xl gap-space-md">
          <div>
            <div className="inline-flex items-center gap-space-xs font-label-uppercase text-xs text-secondary tracking-widest uppercase mb-1 px-3 py-1 rounded-full bg-surface-black border border-border-strong">
              3D BOX STUDIO
            </div>
            <h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface uppercase tracking-tight">
              CUSTOMIZE YOUR <span className="text-primary-container">3D</span> BOX.
            </h2>
            <p className="font-body-md text-sm sm:text-base text-text-muted mt-2 max-w-2xl">
              Drag to inspect in 360°, set exact width, size, and board thickness, pick any color, and swap tactile textures live.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsLidOpen((prev) => !prev)}
              className="px-4 py-2 rounded-full bg-surface-black border border-border-strong text-on-surface font-label-uppercase text-xs hover:border-primary-container transition-colors flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-sm text-secondary">
                {isLidOpen ? 'inventory_2' : 'unarchive'}
              </span>
              {isLidOpen ? 'CLOSE LID' : 'OPEN LID'}
            </button>
            <button
              type="button"
              onClick={() => setAutoSpin((prev) => !prev)}
              className={`px-4 py-2 rounded-full border font-label-uppercase text-xs transition-colors flex items-center gap-1.5 ${
                autoSpin
                  ? 'bg-primary-container/15 border-primary-container text-on-surface'
                  : 'bg-surface-black border-border-strong text-text-muted hover:text-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-sm">360</span>
              {autoSpin ? 'SPINNING' : 'AUTO SPIN'}
            </button>
          </div>
        </div>

        {/* Main 3D Stage + Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-stretch">
          {/* Left: Interactive 3D Viewport */}
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="lg:col-span-7 relative min-h-[380px] sm:min-h-[500px] rounded-2xl bg-surface-charcoal border border-border-strong overflow-hidden flex items-center justify-center cursor-grab active:cursor-grabbing select-none touch-none"
          >
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-radial-glow opacity-75" />

            <div className="absolute top-4 left-4 z-20 px-3 py-1 rounded-full bg-surface-charcoal/90 border border-border-subtle font-label-uppercase text-[10px] sm:text-[11px] text-text-muted flex items-center gap-2 pointer-events-none">
              DRAG TO ROTATE 360°
            </div>

            <div className="absolute bottom-4 left-4 z-20 px-3 py-1.5 rounded-full bg-surface-charcoal/90 border border-border-subtle font-label-uppercase text-[10px] sm:text-[11px] text-on-surface pointer-events-none">
              {widthMm}×{depthMm}×{heightMm}mm • {thicknessMm}mm • {colorLabel} • {texture.name}
            </div>

            {/* 3D Perspective Container */}
            <div className="relative scale-75 sm:scale-100" style={{ perspective: '1100px' }}>
              <div
                className="relative transition-all duration-200"
                style={{
                  width: `${W}px`,
                  height: `${H}px`,
                  transformStyle: 'preserve-3d',
                  transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
                }}
              >
                {/* Front Face */}
                <div
                  style={{
                    ...faceBaseStyle,
                    width: `${W}px`,
                    height: `${H}px`,
                    transform: `translateZ(${D / 2}px)`,
                  }}
                  className={`absolute top-0 left-0 border ${texture.className} flex items-center justify-center`}
                >
                  <div style={{ backgroundColor: foil.hex }} className="w-12 h-[2px] opacity-85" />
                </div>

                {/* Back Face */}
                <div
                  style={{
                    ...faceBaseStyle,
                    width: `${W}px`,
                    height: `${H}px`,
                    transform: `rotateY(180deg) translateZ(${D / 2}px)`,
                    filter: 'brightness(0.8)',
                  }}
                  className={`absolute top-0 left-0 border ${texture.className}`}
                />

                {/* Right Face */}
                <div
                  style={{
                    ...faceBaseStyle,
                    width: `${D}px`,
                    height: `${H}px`,
                    left: `${(W - D) / 2}px`,
                    transform: `rotateY(90deg) translateZ(${W / 2}px)`,
                    filter: 'brightness(0.88)',
                  }}
                  className={`absolute top-0 border ${texture.className}`}
                />

                {/* Left Face */}
                <div
                  style={{
                    ...faceBaseStyle,
                    width: `${D}px`,
                    height: `${H}px`,
                    left: `${(W - D) / 2}px`,
                    transform: `rotateY(-90deg) translateZ(${W / 2}px)`,
                    filter: 'brightness(0.92)',
                  }}
                  className={`absolute top-0 border ${texture.className}`}
                />

                {/* Bottom Face */}
                <div
                  style={{
                    ...faceBaseStyle,
                    width: `${W}px`,
                    height: `${D}px`,
                    top: `${(H - D) / 2}px`,
                    transform: `rotateX(-90deg) translateZ(${H / 2}px)`,
                    filter: 'brightness(0.65)',
                  }}
                  className={`absolute left-0 border ${texture.className}`}
                />

                {/* Inner Cavity */}
                <div
                  style={{
                    width: `${Math.max(W - 8, 20)}px`,
                    height: `${Math.max(D - 8, 20)}px`,
                    top: `${(H - Math.max(D - 8, 20)) / 2}px`,
                    left: '4px',
                    transform: `rotateX(90deg) translateZ(${Math.max(H / 2 - 8, 4)}px)`,
                    background:
                      'radial-gradient(circle at center, #2a0c0e 0%, #110607 75%, #090304 100%)',
                    boxShadow: 'inset 0 0 26px rgba(0,0,0,0.9)',
                  }}
                  className="absolute border border-primary-container/30 flex items-center justify-center"
                >
                  <div className="px-3 py-2 rounded-lg border border-secondary/35 bg-surface-black/60 flex items-center justify-center">
                    <span className="font-label-uppercase text-[9px] tracking-widest text-secondary/80">
                      FOAM INSERT
                    </span>
                  </div>
                </div>

                {/* Hinged Top Lid */}
                <div
                  style={{
                    width: `${W}px`,
                    height: `${D}px`,
                    top: 0,
                    left: 0,
                    transformStyle: 'preserve-3d',
                    transformOrigin: '50% 0% 0px',
                    transform: `translateZ(-${D / 2}px) rotateX(${isLidOpen ? 136 : 90}deg)`,
                    transition: 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                  className="absolute"
                >
                  <div
                    style={{
                      ...faceBaseStyle,
                      filter: 'brightness(1.06)',
                    }}
                    className={`absolute inset-0 border ${texture.className} flex flex-col items-center justify-center p-4`}
                  >
                    <div
                      style={{ borderColor: foil.hex }}
                      className="w-full h-full border border-dashed opacity-80 flex flex-col items-center justify-center gap-1.5 px-3"
                    >
                      <span
                        style={{ color: foil.hex }}
                        className="font-headline-md text-sm tracking-[0.22em] uppercase text-center break-words max-w-full"
                      >
                        {brandText.trim() || 'RMK STUDIO'}
                      </span>
                      <span
                        style={{ backgroundColor: foil.hex }}
                        className="w-10 h-[1.5px] opacity-80"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Customization Controls */}
          <div className="lg:col-span-5 bg-surface-black border border-border-subtle rounded-2xl p-space-lg flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-4">
              {/* 1. Dimensions: Width, Depth, Height & Thickness */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-label-uppercase text-xs text-on-surface tracking-widest">
                    01 · SIZE &amp; THICKNESS
                  </span>
                  <span className="font-label-uppercase text-[11px] text-secondary">
                    {widthMm} × {depthMm} × {heightMm} mm
                  </span>
                </div>

                <div className="flex flex-col gap-2 mb-2.5">
                  <DimensionControl
                    label="WIDTH"
                    value={widthMm}
                    min={120}
                    max={400}
                    onChange={setWidthMm}
                  />
                  <DimensionControl
                    label="DEPTH"
                    value={depthMm}
                    min={100}
                    max={360}
                    onChange={setDepthMm}
                  />
                  <DimensionControl
                    label="HEIGHT"
                    value={heightMm}
                    min={60}
                    max={260}
                    onChange={setHeightMm}
                  />
                </div>

                <div className="flex items-center gap-2">
                  <span className="font-label-uppercase text-[10px] text-text-muted shrink-0">
                    THICKNESS:
                  </span>
                  <div className="grid grid-cols-4 gap-1.5 flex-1">
                    {THICKNESS_OPTIONS.map((t) => {
                      const active = thicknessMm === t;
                      return (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setThicknessMm(t)}
                          className={`py-1.5 rounded-lg border font-label-uppercase text-[11px] transition-colors ${
                            active
                              ? 'bg-primary-container/15 border-primary-container text-on-surface font-bold'
                              : 'bg-surface-charcoal/50 border-border-subtle text-text-muted hover:text-on-surface'
                          }`}
                        >
                          {t.toFixed(1)}mm
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 2. Color Picker (RMK Dark Theme) */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-label-uppercase text-xs text-on-surface tracking-widest">
                    02 · BOARD COLOR
                  </span>
                  <span className="font-label-uppercase text-[11px] text-text-muted">
                    {colorLabel}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  {COLOR_PRESETS.map((preset) => {
                    const active = boxColor.toLowerCase() === preset.hex.toLowerCase();
                    return (
                      <button
                        key={preset.hex}
                        type="button"
                        title={preset.name}
                        aria-label={`Select ${preset.name}`}
                        onClick={() => setBoxColor(preset.hex)}
                        style={{ backgroundColor: preset.hex }}
                        className={`w-8 h-8 rounded-full border-2 transition-transform ${
                          active
                            ? 'border-primary-container scale-110 shadow-lg shadow-primary-container/25'
                            : 'border-border-strong hover:scale-105'
                        }`}
                      />
                    );
                  })}

                  <button
                    type="button"
                    title="Open custom color studio"
                    aria-label="Open custom color studio"
                    onClick={() => setIsColorStudioOpen((prev) => !prev)}
                    className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all ${
                      isColorStudioOpen
                        ? 'border-primary-container bg-primary-container/20 text-on-surface'
                        : 'border-dashed border-border-strong bg-surface-charcoal text-on-surface hover:border-secondary'
                    }`}
                  >
                    <span className="material-symbols-outlined text-sm">palette</span>
                  </button>
                </div>

                {isColorStudioOpen && (
                  <CustomColorPopover
                    color={boxColor}
                    onChange={setBoxColor}
                    onClose={() => setIsColorStudioOpen(false)}
                  />
                )}
              </div>

              {/* 3. Surface Texture */}
              <div>
                <span className="font-label-uppercase text-xs text-on-surface tracking-widest block mb-2">
                  03 · SURFACE TEXTURE
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {TEXTURES.map((tex) => {
                    const active = texture.id === tex.id;
                    return (
                      <button
                        key={tex.id}
                        type="button"
                        onClick={() => setTexture(tex)}
                        className={`p-2 rounded-xl border text-left transition-all ${
                          active
                            ? 'bg-surface-charcoal border-primary-container shadow-md shadow-primary-container/10'
                            : 'bg-surface-charcoal/40 border-border-subtle hover:border-border-strong'
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-0.5">
                          <span
                            style={{ backgroundColor: boxColor }}
                            className={`w-3.5 h-3.5 rounded border border-border-strong shrink-0 ${tex.className}`}
                          />
                          <span className="font-label-uppercase text-[11px] text-on-surface truncate">
                            {tex.name}
                          </span>
                        </div>
                        <p className="font-body-sm text-[10px] text-text-muted truncate">
                          {tex.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4. Metallic Foil Accent */}
              <div>
                <span className="font-label-uppercase text-xs text-on-surface tracking-widest block mb-2">
                  04 · FOIL &amp; STAMPING
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {FOIL_ACCENTS.map((item) => {
                    const active = foil.id === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setFoil(item)}
                        className={`px-3 py-2 rounded-xl border flex items-center gap-2 transition-all ${
                          active
                            ? 'bg-surface-charcoal border-secondary'
                            : 'bg-surface-charcoal/40 border-border-subtle hover:border-border-strong'
                        }`}
                      >
                        <span
                          style={{ backgroundColor: item.hex }}
                          className="w-3.5 h-3.5 rounded-full border border-white/20 shrink-0"
                        />
                        <span className="font-label-uppercase text-[11px] text-on-surface truncate">
                          {item.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 5. Lid Brand Stamp */}
              <div>
                <label
                  htmlFor="box-brand-stamp"
                  className="font-label-uppercase text-xs text-on-surface tracking-widest block mb-1.5"
                >
                  05 · LID STAMP TEXT
                </label>
                <input
                  id="box-brand-stamp"
                  type="text"
                  maxLength={22}
                  value={brandText}
                  onChange={(e) => setBrandText(e.target.value)}
                  placeholder="YOUR BRAND NAME"
                  className="w-full px-3.5 py-2 rounded-xl bg-surface-charcoal border border-border-strong text-on-surface font-label-uppercase text-xs tracking-widest focus:outline-none focus:border-primary-container transition-colors"
                />
              </div>
            </div>

            {/* CTA */}
            <Magnetic className="w-full">
              <button
                type="button"
                onClick={handleQuote}
                className="foil-shimmer w-full py-3.5 rounded-full bg-primary-container text-pure-white font-button-text text-xs sm:text-sm uppercase tracking-wider font-bold hover:brightness-110 transition-all shadow-lg shadow-primary-container/20 flex items-center justify-center gap-2"
              >
                <span>GET QUOTE FOR THIS DESIGN</span>
                <span className="material-symbols-outlined text-base">arrow_forward</span>
              </button>
            </Magnetic>
          </div>
        </div>
      </div>
    </section>
  );
}
