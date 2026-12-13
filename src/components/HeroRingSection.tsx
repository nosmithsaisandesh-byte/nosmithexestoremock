import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  Rotate3d,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BrandLogo } from './BrandLogo';
import { GarmentRing3D } from './GarmentRing3D';
import { formatINR } from '../utils/format';
import type { ColorOption, Size } from '../types';

export const HeroRingSection: React.FC = () => {
  const { products, addToCart } = useStore();
  const shouldReduceMotion = Boolean(useReducedMotion());

  const ringProducts = useMemo(
    () =>
      products
        .filter((p) => typeof p.ringSlot === 'number')
        .sort((a, b) => (a.ringSlot ?? 0) - (b.ringSlot ?? 0))
        .slice(0, 6),
    [products]
  );

  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [frontIndex, setFrontIndex] = useState<number>(0);

  const selectedProduct = selectedIndex !== null ? ringProducts[selectedIndex] : null;
  const [selectedColor, setSelectedColor] = useState<ColorOption | null>(null);
  const [selectedSize, setSelectedSize] = useState<Size>('L');
  const [quantity, setQuantity] = useState<number>(1);
  const [addedBtnState, setAddedBtnState] = useState(false);
  const [audioOn, setAudioOn] = useState(false);

  const ringAngleRef = useRef(0);
  const velocityRef = useRef(0);
  const snapTargetAngleRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const garmentStageRef = useRef<HTMLDivElement>(null);
  const glCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const handleCanvasReady = useCallback((canvas: HTMLCanvasElement) => {
    glCanvasRef.current = canvas;
  }, []);

  const openProduct = (idx: number) => {
    const p = ringProducts[idx];
    if (!p) return;
    setSelectedIndex(idx);
    setSelectedColor(p.colors[0]);
    setSelectedSize(p.sizes.includes('L') ? 'L' : p.sizes[0]);
    setQuantity(1);
    setAddedBtnState(false);
  };

  const closeProduct = () => {
    setSelectedIndex(null);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedIndex(null);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!audioRef.current) {
      const a = new Audio('/assets/audio/studio-ambient.wav');
      a.loop = true;
      a.volume = 0.25;
      audioRef.current = a;
    }
    if (audioOn) {
      audioRef.current.play().catch(() => { });
    } else {
      audioRef.current.pause();
    }
    return () => {
      audioRef.current?.pause();
    };
  }, [audioOn]);

  const snapToRingSlot = (idx: number) => {
    const targetTheta = -(idx * Math.PI * 2) / 6;
    const twoPi = Math.PI * 2;
    const current = ringAngleRef.current;
    const k = Math.round((current - targetTheta) / twoPi);
    snapTargetAngleRef.current = targetTheta + k * twoPi;
    velocityRef.current = 0;
  };

  const activeIndexDisplay = hoveredIndex ?? selectedIndex ?? frontIndex;
  const activeDisplayProduct = ringProducts[activeIndexDisplay] ?? ringProducts[0];

  const activeColorHex = selectedColor?.hex ?? selectedProduct?.colors[0]?.hex ?? '#0D0D10';
  const activeTrimHex = selectedColor?.trimHex ?? selectedProduct?.colors[0]?.trimHex ?? '#070709';

  const handleAddToBag = () => {
    if (!selectedProduct) return;
    const col = selectedColor ?? selectedProduct.colors[0];

    let snapshotUrl: string | undefined;
    try {
      if (glCanvasRef.current) {
        snapshotUrl = glCanvasRef.current.toDataURL('image/png');
      }
    } catch {
      snapshotUrl = undefined;
    }

    addToCart(selectedProduct, col, selectedSize, quantity, {
      sourceEl: garmentStageRef.current,
      snapshotUrl,
      openDrawer: false,
    });

    setAddedBtnState(true);
    window.setTimeout(() => setAddedBtnState(false), 1800);
  };

  return (
    <section
      id="ring"
      ref={garmentStageRef}
      aria-label="NOSMITH.EXE Interactive 3D Garment Ring"
      className="relative min-h-[800px] h-[100svh] w-full overflow-hidden border-t border-[rgba(213,201,186,0.14)] bg-[#080808] pt-16 text-[#F2F0ED]"
    >
      {/* Ghost Wordmark behind 3D Garment Ring */}
      <div className="pointer-events-none absolute inset-0 z-0 flex flex-col items-center justify-center overflow-hidden px-4">
        <BrandLogo variant="ghost" className="w-[90vw] max-w-[1220px] h-auto" />
        <span className="mt-2 font-mono text-[10px] tracking-[0.55em] text-[#D5C9BA]/[0.12] uppercase">
          DROP_001_ARCHIVE · 01—06
        </span>
      </div>

      {/* Section Edge Telemetry (Clears fixed 64px top bar) */}
      <div className="pointer-events-none absolute top-20 left-4 sm:left-8 z-10 font-mono text-[10px] tracking-[0.26em] text-[#B8B8B8]">
        <div className="text-[#8D2338] font-medium">02 // 3D GARMENT RING</div>
        <div className="mt-0.5 hidden sm:block text-[#D5C9BA]/75">DRAG RING · CLICK GARMENT FOR 360° INSPECT</div>
      </div>

      <div className="pointer-events-none absolute top-20 right-4 sm:right-8 z-10 hidden md:block text-right font-mono text-[10px] tracking-[0.26em] text-[#B8B8B8]">
        <div className="text-[#F2F0ED]">6 SCULPTED .GLB GARMENTS</div>
        <div className="mt-0.5 text-[#D5C9BA]/75">LIVE 3D COLOUR SWAPS</div>
      </div>

      {/* 3D WebGL Garment Ring Stage */}
      <div className="absolute inset-0 z-10">
        <GarmentRing3D
          ringProducts={ringProducts}
          selectedIndex={selectedIndex}
          hoveredIndex={hoveredIndex}
          activeColorHex={activeColorHex}
          activeTrimHex={activeTrimHex}
          reducedMotion={shouldReduceMotion}
          ringAngleRef={ringAngleRef}
          velocityRef={velocityRef}
          snapTargetAngleRef={snapTargetAngleRef}
          onSelect={openProduct}
          onHover={setHoveredIndex}
          onFrontIndexChange={setFrontIndex}
          onCanvasReady={handleCanvasReady}
        />
      </div>

      {/* Round Close Button at top-right of selected left-side 3D garment */}
      <AnimatePresence>
        {selectedProduct && (
          <motion.div
            initial={{ opacity: 0, scale: 0.78 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.78 }}
            transition={{ duration: 0.3 }}
            className="absolute top-16 left-4 sm:left-8 lg:left-[40%] z-30 flex items-center gap-3"
          >
            <button
              type="button"
              onClick={closeProduct}
              aria-label="Close 3D garment inspection (Escape)"
              className="flex h-10 w-10 items-center justify-center border border-[#8D2338] bg-[#080808] text-[#F2F0ED] hover:bg-[#390D19] transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            <span className="hidden sm:inline-flex items-center gap-1.5 border border-[rgba(213,201,186,0.2)] bg-[#080808] px-3 py-1.5 font-mono text-[10px] tracking-[0.2em] text-[#B8B8B8]">
              <Rotate3d className="h-3.5 w-3.5 text-[#8D2338]" />
              ORBIT 360° · ESC TO RETURN
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Right-hand / Mobile-bottom Staggered Product Panel */}
      <AnimatePresence>
        {selectedProduct && (
          <motion.aside
            initial={{ opacity: 0, x: 52 }}
            animate={{ opacity: 1, x: 0, transition: { duration: 0.56, ease: [0.16, 1, 0.3, 1] } }}
            exit={{ opacity: 0, x: 52, transition: { duration: 0.3, ease: [0.4, 0, 1, 1] } }}
            aria-label={`${selectedProduct.name} details`}
            className="fixed lg:absolute right-0 bottom-0 lg:top-20 lg:bottom-6 z-30 w-full lg:w-[440px] max-h-[56vh] lg:max-h-none overflow-y-auto border-t lg:border border-[rgba(213,201,186,0.2)] bg-[#080808] lg:right-8 p-5 sm:p-6"
          >
            <motion.div
              initial="hidden"
              animate="show"
              variants={{
                hidden: {},
                show: { transition: { staggerChildren: 0.05, delayChildren: 0.12 } },
              }}
              className="space-y-4"
            >
              <motion.div
                variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }}
                className="flex items-start justify-between gap-3 border-b border-[rgba(213,201,186,0.14)] pb-3.5"
              >
                <div>
                  <span className="font-mono text-[10px] tracking-[0.24em] text-[#8D2338] uppercase">
                    {selectedProduct.jinkiCode} // GSM_GRADE {selectedProduct.animaSync}%
                  </span>
                  <h2 className="mt-1 font-garment text-2xl sm:text-3xl uppercase tracking-tight text-[#F2F0ED]">
                    {selectedProduct.name}
                  </h2>
                  <p className="font-mono text-[11px] text-[#B8B8B8]">{selectedProduct.subtitle}</p>
                </div>
                <span className="font-mono text-lg sm:text-xl font-bold text-[#F2F0ED] whitespace-nowrap">
                  {formatINR(selectedProduct.priceInr)}
                </span>
              </motion.div>

              <motion.div
                variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }}
                className="space-y-2"
              >
                <p className="text-xs sm:text-sm leading-relaxed text-[#D5C9BA]">
                  {selectedProduct.description}
                </p>
                <p className="border-l-2 border-[#8D2338] pl-3 font-mono text-[10px] text-[#B8B8B8]">
                  {selectedProduct.jinkiNote}
                </p>
              </motion.div>

              {/* 4 Live 3D Colourway Swatches */}
              <motion.div
                variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }}
                className="space-y-2"
              >
                <div className="flex justify-between font-mono text-[10px] tracking-[0.2em] text-[#B8B8B8]">
                  <span>
                    COLOURWAY: <strong className="text-[#F2F0ED]">{selectedColor?.name}</strong>
                  </span>
                  <span className="text-[#D5C9BA]">LIVE 3D MATERIAL</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {selectedProduct.colors.map((col) => {
                    const active = selectedColor?.code === col.code;
                    return (
                      <button
                        key={col.code}
                        type="button"
                        onClick={() => setSelectedColor(col)}
                        aria-label={`Select colour ${col.name}`}
                        className={`inline-flex items-center gap-2 border px-3 py-2 font-mono text-[10px] tracking-[0.12em] cursor-pointer transition-colors ${active
                          ? 'border-[#8D2338] bg-[#390D19]/75 text-[#F2F0ED]'
                          : 'border-[rgba(213,201,186,0.16)] bg-[#080808] text-[#B8B8B8] hover:border-[#D5C9BA]'
                          }`}
                      >
                        <span
                          className="h-3.5 w-3.5 shrink-0 rounded-full border border-white/25"
                          style={{ backgroundColor: col.hex }}
                        />
                        <span className="truncate">{col.name}</span>
                      </button>
                    );
                  })}
                </div>
              </motion.div>

              {/* Sizes S / M / L / XL */}
              <motion.div
                variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }}
                className="space-y-2"
              >
                <span className="block font-mono text-[10px] tracking-[0.2em] text-[#B8B8B8]">
                  SIZE: <strong className="text-[#F2F0ED]">{selectedSize}</strong>
                </span>
                <div className="grid grid-cols-4 gap-2">
                  {selectedProduct.sizes.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      className={`border py-2 font-mono text-xs transition-colors cursor-pointer ${selectedSize === sz
                        ? 'border-[#8D2338] bg-[#8D2338] text-[#F2F0ED] font-bold'
                        : 'border-[rgba(213,201,186,0.16)] bg-[#080808] text-[#D5C9BA] hover:border-[#F2F0ED]'
                        }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </motion.div>

              {/* Quantity + ADD TO BAG → */}
              <motion.div
                variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }}
                className="flex gap-2.5 pt-1"
              >
                <div className="inline-flex items-center border border-[rgba(213,201,186,0.2)] bg-[#080808]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="px-2.5 py-3 text-[#B8B8B8] hover:text-[#F2F0ED] cursor-pointer"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="px-2.5 font-mono text-xs font-bold">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                    aria-label="Increase quantity"
                    className="px-2.5 py-3 text-[#B8B8B8] hover:text-[#F2F0ED] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAddToBag}
                  className={`flex-1 inline-flex items-center justify-center gap-2 py-3.5 font-mono text-xs font-bold tracking-[0.2em] transition-colors cursor-pointer ${addedBtnState
                    ? 'bg-[#D5C9BA] text-[#080808]'
                    : 'bg-[#8D2338] text-[#F2F0ED] hover:bg-[#390D19] border border-[#8D2338]'
                    }`}
                >
                  {addedBtnState ? (
                    <>
                      <Check className="h-4 w-4" />
                      ADDED TO BAG ✓
                    </>
                  ) : (
                    <>ADD TO BAG →</>
                  )}
                </button>
              </motion.div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[rgba(213,201,186,0.14)] font-mono text-[10px]">
                <Link
                  to={`/product/${selectedProduct.id}`}
                  className="inline-flex items-center gap-1.5 tracking-[0.18em] text-[#D5C9BA] hover:text-[#F2F0ED]"
                >
                  FULL STUDIO GALLERY & SPECS
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <div className="flex items-center gap-3">
                  <Link
                    to={`/try-on?sku=${encodeURIComponent(selectedProduct.name)}`}
                    className="inline-flex items-center gap-1 border border-[#8D2338] bg-[#390D19]/60 px-2.5 py-1 tracking-[0.16em] text-[#F2F0ED] hover:bg-[#8D2338] transition-colors"
                  >
                    TRY ON ME ↗
                  </Link>
                  <span className="text-[#B8B8B8]">{selectedProduct.stock} IN ATELIER</span>
                </div>
              </div>
            </motion.div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Bottom HUD: Rolling Index (01-06) + Ring Nav */}
      {!selectedProduct && activeDisplayProduct && (
        <div className="pointer-events-none absolute inset-x-0 bottom-5 z-20 mx-auto flex max-w-[1440px] flex-col sm:flex-row sm:items-end justify-between gap-4 px-4 sm:px-8">
          {/* Bottom-left Rolling Silkscreen Index */}
          <div className="pointer-events-auto flex items-end gap-4 border-l-2 border-[#8D2338] bg-[#080808] pl-3.5 pr-5 py-2.5 border-y border-r border-y-[rgba(213,201,186,0.14)] border-r-[rgba(213,201,186,0.14)]">
            <div className="overflow-hidden h-10 sm:h-12 flex items-center">
              <AnimatePresence mode="wait">
                <motion.span
                  key={activeIndexDisplay}
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -20, opacity: 0 }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  className="font-pixel text-3xl sm:text-4xl text-[#8D2338] leading-none block"
                >
                  {String(activeIndexDisplay + 1).padStart(2, '0')}
                </motion.span>
              </AnimatePresence>
            </div>

            <div>
              <div className="font-mono text-[10px] tracking-[0.22em] text-[#B8B8B8]">
                / 06 · {activeDisplayProduct.jinkiCode}
              </div>
              <div className="mt-0.5 flex items-baseline gap-3">
                <button
                  type="button"
                  onClick={() => openProduct(activeIndexDisplay)}
                  className="font-garment text-xl sm:text-2xl uppercase tracking-tight text-[#F2F0ED] hover:text-[#D5C9BA] transition-colors cursor-pointer"
                >
                  {activeDisplayProduct.name}
                </button>
                <span className="font-mono text-xs text-[#D5C9BA]">
                  {formatINR(activeDisplayProduct.priceInr)}
                </span>
              </div>
              <div className="mt-0.5 font-mono text-[10px] text-[#B8B8B8]">
                {activeDisplayProduct.subtitle} · CLICK TO INSPECT 3D
              </div>
            </div>
          </div>

          {/* Ring Navigation Controls + Audio */}
          <div className="pointer-events-auto flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setAudioOn((v) => !v)}
              aria-label={audioOn ? 'Mute studio audio' : 'Play studio ambient audio'}
              className="flex h-9 w-9 items-center justify-center border border-[rgba(213,201,186,0.18)] bg-[#080808] text-[#B8B8B8] hover:border-[#8D2338] cursor-pointer"
            >
              {audioOn ? (
                <Volume2 className="h-3.5 w-3.5 text-[#8D2338]" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
            </button>

            <div className="flex items-center gap-1.5 border border-[rgba(213,201,186,0.18)] bg-[#080808] px-2.5 py-1.5">
              <button
                type="button"
                onClick={() => snapToRingSlot((frontIndex - 1 + 6) % 6)}
                aria-label="Previous garment in ring"
                className="p-1 text-[#B8B8B8] hover:text-[#F2F0ED] cursor-pointer"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>

              <div className="flex items-center gap-1.5 px-1">
                {ringProducts.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => snapToRingSlot(idx)}
                    aria-label={`Rotate to ${p.name}`}
                    className={`h-1.5 transition-all cursor-pointer ${frontIndex === idx
                      ? 'w-6 bg-[#8D2338]'
                      : 'w-2 bg-[#390D19] hover:bg-[#B8B8B8]'
                      }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={() => snapToRingSlot((frontIndex + 1) % 6)}
                aria-label="Next garment in ring"
                className="p-1 text-[#B8B8B8] hover:text-[#F2F0ED] cursor-pointer"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <Link
              to="/shop"
              className="hidden sm:inline-flex items-center gap-1.5 bg-[#8D2338] border border-[#8D2338] px-4 py-2.5 font-mono text-[10px] font-bold tracking-[0.2em] text-[#F2F0ED] hover:bg-[#390D19] transition-colors"
            >
              CATALOG (12)
            </Link>
          </div>
        </div>
      )}
    </section>
  );
};
