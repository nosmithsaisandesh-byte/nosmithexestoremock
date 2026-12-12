import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/format';
import type { Product, Size } from '../types';

const SLOT_X = [352, 445, 515, 578, 635, 688, 736, 780, 820, 856, 888, 918];
const SLOT_SCALE = [1.48, 1.32, 1.15, 1.00, 0.87, 0.75, 0.65, 0.56, 0.48, 0.41, 0.36, 0.32];

const CUTOUT_BY_ID: Record<string, string> = {
  'void-01': '/assets/products/cutouts/void01-front.png',
  static: '/assets/products/cutouts/static-tee-front.png',
  afterhours: '/assets/products/cutouts/afterhours-denim-front.png',
  glitch: '/assets/products/cutouts/glitch-cargo-front.png',
  'chrome-99': '/assets/products/cutouts/chrome99-front.png',
  signal: '/assets/products/cutouts/signal-cap-front.png',
  'system-failure': '/assets/products/cutouts/system-failure-front.png',
  'no-signal': '/assets/products/cutouts/no-signal-ls-front.png',
  'nex-archive': '/assets/products/cutouts/nex-archive-front.png',
  'dead-pixel': '/assets/products/cutouts/deadpixel-denim-front.png',
  'error-404': '/assets/products/cutouts/error404-front.png',
  nightshift: '/assets/products/cutouts/nightshift-trousers-front.png',
};

function railY(x: number): number {
  return 5 + 0.641 * (x - 330);
}

type DetailTab = 'hanger' | 'weave' | 'hardware';

export const DiagonalRailSection: React.FC = () => {
  const { products, addToCart } = useStore();
  const railItems = useMemo(() => products.slice(0, 12), [products]);
  const total = railItems.length;

  const [frontIdx, setFrontIdx] = useState(0);
  const [hoveredSlot, setHoveredSlot] = useState<number | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailTab, setDetailTab] = useState<DetailTab>('hanger');
  const [selectedSize, setSelectedSize] = useState<Size>('L');
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [stageScale, setStageScale] = useState(1);
  const [isMobile, setIsMobile] = useState(false);

  const stageWrapRef = useRef<HTMLDivElement>(null);
  const lastStepTimeRef = useRef(0);
  const touchStartXRef = useRef<number | null>(null);
  const stepTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const updateScale = () => {
      const vw = window.innerWidth;
      setIsMobile(vw < 768);
      setStageScale(Math.min(1, vw / 1440));
    };
    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, []);

  const stepBy = useCallback(
    (delta: number) => {
      if (total === 0) return;
      const now = performance.now();
      if (now - lastStepTimeRef.current < 95) return;
      lastStepTimeRef.current = now;
      setFrontIdx((prev) => (prev + delta + total) % total);
      setAddedFeedback(false);
    },
    [total]
  );

  // Step-by-step advance when clicking a rear hanger
  const advanceToSlot = useCallback(
    (steps: number) => {
      if (steps <= 0) return;
      if (stepTimerRef.current) window.clearInterval(stepTimerRef.current);
      let remaining = steps;
      stepTimerRef.current = window.setInterval(() => {
        setFrontIdx((prev) => (prev + 1) % total);
        remaining -= 1;
        if (remaining <= 0 && stepTimerRef.current) {
          window.clearInterval(stepTimerRef.current);
          stepTimerRef.current = null;
        }
      }, 120);
    },
    [total]
  );

  useEffect(() => {
    return () => {
      if (stepTimerRef.current) window.clearInterval(stepTimerRef.current);
    };
  }, []);

  // Keyboard navigation when detail is open or section focused
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && detailOpen) {
        setDetailOpen(false);
      } else if (e.key === 'ArrowRight') {
        stepBy(1);
      } else if (e.key === 'ArrowLeft') {
        stepBy(-1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [detailOpen, stepBy]);

  const frontProduct: Product | undefined = railItems[frontIdx];

  const handleWheel = (e: React.WheelEvent<HTMLElement>) => {
    // Only intercept horizontal trackpad swipes or Shift+Wheel so vertical page scrolling stays unlocked
    const isHorizontalIntent = Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey;
    if (!isHorizontalIntent || detailOpen) return;
    const raw = Math.abs(e.deltaX) > 4 ? e.deltaX : e.deltaY;
    if (Math.abs(raw) > 10) {
      stepBy(raw > 0 ? 1 : -1);
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    if (touchStartXRef.current === null || detailOpen) return;
    const dx = e.changedTouches[0].clientX - touchStartXRef.current;
    if (Math.abs(dx) > 36) {
      stepBy(dx < 0 ? 1 : -1);
    }
    touchStartXRef.current = null;
  };

  const handleAddToBag = () => {
    if (!frontProduct) return;
    addToCart(frontProduct, frontProduct.colors[0], selectedSize, 1, {
      sourceEl: stageWrapRef.current,
      openDrawer: false,
    });
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1800);
  };

  if (!frontProduct) return null;

  const frontCutout = CUTOUT_BY_ID[frontProduct.id] ?? frontProduct.primaryImage;
  const weaveImg =
    frontProduct.angles.find((a) => a.viewType === 'detail')?.src ??
    '/assets/textures/boro-embroidery.jpg';
  const hardwareImg =
    frontProduct.angles.find((a) => a.viewType === 'editorial')?.src ??
    '/assets/textures/ykk-zipper-macro.jpg';

  const tabImage =
    detailTab === 'hanger' ? frontCutout : detailTab === 'weave' ? weaveImg : hardwareImg;

  return (
    <section
      id="rail"
      ref={stageWrapRef}
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      aria-label="NOSMITH.EXE Diagonal Garment Rail Archive"
      style={{
        background:
          'radial-gradient(70% 80% ellipse at 80% 40%, #18181D 0%, transparent 70%), linear-gradient(90deg, #060608 0%, #0A0A0D 35%, #101014 70%, #141418 100%)',
      }}
      className="relative min-h-[820px] w-full overflow-hidden border-t border-[#1c1c23] text-[#F3F1EC] select-none"
    >
      {/* Subtle Topographic Grid Ticks */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'radial-gradient(rgba(119,119,125,0.35) 1px, transparent 1px)',
          backgroundSize: '42px 42px',
        }}
      />

      {/* Top Section Header Telemetry */}
      <div className="relative z-30 mx-auto flex max-w-[1440px] items-center justify-between px-4 sm:px-8 pt-6 font-mono text-[10px] tracking-[0.26em] text-[#77777D]">
        <div>
          <span className="text-[#E63242]">03 // SHOP — THE RAIL</span>
          <span className="ml-4 hidden md:inline text-[#C0C0C5]">
            12-PIECE DROP_001 ARCHIVE · SWIPE / ARROWS / CLICK GARMENT
          </span>
        </div>
        <span className="text-[#D6C9A7]">SECTOR: ABYSS_01</span>
      </div>

      {/* MOBILE (< 768px) RESPONSIVE HANGER STAGE */}
      {isMobile ? (
        <div className="relative z-20 flex flex-col px-4 pt-6 pb-12 space-y-6">
          <div className="relative flex flex-col items-center justify-center border border-[#24242c] bg-[#0c0c10]/90 p-5">
            {/* Mini steel rail bar */}
            <div className="mb-2 h-1.5 w-3/4 bg-gradient-to-r from-[#E2E2E8] via-[#77777D] to-[#222228] relative">
              <div className="absolute inset-x-0 top-0 h-[1px] bg-[#E63242]" />
            </div>
            <img
              src={frontCutout}
              alt={frontProduct.name}
              className="h-[340px] w-auto object-contain drop-shadow-[0_24px_30px_rgba(0,0,0,0.9)]"
            />
          </div>

          <div className="space-y-4 border border-[#22222a] bg-[#111114] p-5">
            <div className="flex items-baseline justify-between">
              <span className="font-pixel text-xl text-[#E63242]">
                {String(frontIdx + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
              </span>
              <span className="font-mono text-sm font-bold text-[#F3F1EC]">
                {formatINR(frontProduct.priceInr)}
              </span>
            </div>
            <h2 className="font-display text-2xl uppercase tracking-tight">
              {frontProduct.name} // {frontProduct.subtitle}
            </h2>
            <p className="text-xs leading-relaxed text-[#C0C0C5]">{frontProduct.description}</p>
            <div className="flex items-center justify-between gap-2 pt-2">
              <button
                type="button"
                onClick={() => stepBy(-1)}
                className="border border-[#2b2b34] px-4 py-2.5 font-mono text-xs cursor-pointer"
              >
                ← PREV
              </button>
              <button
                type="button"
                onClick={handleAddToBag}
                className="flex-1 bg-[#E63242] py-2.5 font-mono text-xs font-bold tracking-[0.16em] text-[#F3F1EC] cursor-pointer"
              >
                {addedFeedback ? 'ADDED TO BAG ✓' : `ADD TO BAG →`}
              </button>
              <button
                type="button"
                onClick={() => stepBy(1)}
                className="border border-[#2b2b34] px-4 py-2.5 font-mono text-xs cursor-pointer"
              >
                NEXT →
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* DESKTOP / TABLET 1440x900 HINA DIAGONAL RAIL STAGE */
        <div
          className="relative mx-auto overflow-visible"
          style={{
            width: 1440 * stageScale,
            height: 820 * stageScale,
          }}
        >
          <div
            style={{
              width: 1440,
              height: 900,
              transform: `scale(${stageScale})`,
              transformOrigin: 'top left',
            }}
            className="relative"
          >
            {/* Left-edge vertical progress bar (01 to 12) */}
            <div className="absolute left-8 top-[160px] bottom-[140px] z-30 flex flex-col items-center justify-between">
              <span className="font-pixel text-[11px] text-[#E63242]">
                {String(frontIdx + 1).padStart(2, '0')}
              </span>
              <div className="relative my-3 w-[2px] flex-1 bg-[#25252e]">
                <div
                  className="absolute top-0 left-0 w-full bg-[#E63242] transition-all duration-300"
                  style={{ height: `${((frontIdx + 1) / total) * 100}%` }}
                />
              </div>
              <span className="font-pixel text-[11px] text-[#77777D]">
                {String(total).padStart(2, '0')}
              </span>
            </div>

            {/* Diagonal Industrial Steel Rail Tube + Crimson Laser Line */}
            <svg
              viewBox="0 0 1440 900"
              className="pointer-events-none absolute inset-0 z-10 h-full w-full"
              style={{
                clipPath: detailOpen ? 'inset(0 46% 0 0)' : 'inset(0 0% 0 0)',
                transition: 'clip-path 0.7s cubic-bezier(0.65, 0, 0.25, 1)',
              }}
              fill="none"
            >
              <defs>
                <linearGradient id="steelTube" x1="250" y1="0" x2="1062" y2="520" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#E2E2E8" />
                  <stop offset="48%" stopColor="#77777D" />
                  <stop offset="100%" stopColor="#222228" />
                </linearGradient>
              </defs>
              {/* Pipe mount flange top-left */}
              <circle cx="250" cy={railY(250)} r="11" fill="#222228" stroke="#77777D" strokeWidth="2" />
              {/* Tapered steel pipe from x=250 to x=1062 */}
              <polygon
                points={`250,${railY(250) - 9} 1062,${railY(1062) - 4} 1062,${railY(1062) + 4} 250,${railY(250) + 9}`}
                fill="url(#steelTube)"
              />
              {/* #E63242 Crimson laser calibration line along upper edge */}
              <line
                x1="250"
                y1={railY(250) - 9}
                x2="1062"
                y2={railY(1062) - 4}
                stroke="#E63242"
                strokeWidth="1.6"
                opacity="0.88"
              />
              {/* End cap */}
              <circle cx="1062" cy={railY(1062)} r="5" fill="#77777D" />
            </svg>

            {/* Elliptical Floor Shadow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-[240px] top-[735px] h-16 w-[690px] rounded-full opacity-80 blur-2xl"
              style={{
                background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.92) 0%, transparent 72%)',
              }}
            />

            {/* 12 Hanging Garments on Industrial Metal Hangers */}
            {railItems.map((item, idx) => {
              const slot = (idx - frontIdx + total) % total;
              const baseX = SLOT_X[slot] ?? 893;
              const baseScale = SLOT_SCALE[slot] ?? 0.19;
              const isFront = slot === 0;
              const isHovered = hoveredSlot === slot;
              const behindHovered =
                hoveredSlot !== null && slot > hoveredSlot && !detailOpen;

              // Detail wedge compression for slots 1..11
              const wedgeX = detailOpen && !isFront ? 352 + (baseX - 352) * 0.36 : baseX;
              const hoverDx = !detailOpen && isHovered ? 38 * baseScale : behindHovered ? 18 * baseScale : 0;
              const hoverDy = !detailOpen && isHovered ? 6 : 0;
              const hoverRot = !detailOpen && isHovered ? -6 : 0;
              const effScale = !detailOpen && isHovered ? baseScale * 1.035 : baseScale;

              const finalX = wedgeX + hoverDx;
              const hookY = railY(finalX) + hoverDy;
              const cutoutSrc = CUTOUT_BY_ID[item.id] ?? item.primaryImage;

              return (
                <div
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`${item.name} — ${formatINR(item.priceInr)}`}
                  onMouseEnter={() => setHoveredSlot(slot)}
                  onMouseLeave={() => setHoveredSlot(null)}
                  onClick={() => {
                    if (isFront) {
                      setSelectedSize(item.sizes.includes('L') ? 'L' : item.sizes[0]);
                      setDetailOpen(true);
                    } else if (!detailOpen) {
                      advanceToSlot(slot);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      if (isFront) setDetailOpen(true);
                      else advanceToSlot(slot);
                    }
                  }}
                  style={{
                    position: 'absolute',
                    left: finalX,
                    top: hookY,
                    zIndex: 100 - slot,
                    transformOrigin: 'top center',
                    transform: `translate(-50%, 0) scale(${effScale}) rotate(${hoverRot}deg)`,
                    opacity: detailOpen && !isFront ? 0.55 : 1,
                    filter:
                      detailOpen && !isFront
                        ? 'blur(7px) brightness(0.75)'
                        : isFront
                          ? 'drop-shadow(0 24px 36px rgba(0,0,0,0.92))'
                          : `brightness(${Math.max(0.42, 1 - slot * 0.055)}) drop-shadow(0 16px 24px rgba(0,0,0,0.85))`,
                    transition: detailOpen
                      ? 'all 0.7s cubic-bezier(0.65, 0, 0.25, 1)'
                      : 'all 0.55s cubic-bezier(0.2, 0.75, 0.2, 1)',
                  }}
                  className="cursor-pointer focus:outline-none"
                >
                  {/* Sleek Brushed-Steel Hook & Crossbar snapped directly into garment collar/waistband */}
                  <svg
                    width="140"
                    height="36"
                    viewBox="0 0 140 36"
                    className="mx-auto -mb-3 block relative z-10"
                    fill="none"
                  >
                    <path
                      d="M70 1 C75 1 78 6 73 10 L70 15"
                      stroke="#E2E2E8"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                    />
                    <path
                      d="M70 15 L14 31 C9 32.5 11 35 16 35 L124 35 C129 35 131 32.5 126 31 Z"
                      fill="#18181E"
                      stroke="#9A9AA4"
                      strokeWidth="1.6"
                    />
                    <rect x="65" y="15" width="10" height="4" fill="#E63242" />
                  </svg>

                  {/* Real Alpha-Keyed Studio Garment Image (snapped up into hanger) */}
                  <img
                    src={cutoutSrc}
                    alt={item.name}
                    draggable={false}
                    className="-mt-4 h-[380px] w-[285px] object-contain pointer-events-none"
                  />
                </div>
              );
            })}

            {/* Right-Hand Spec Column (left: 1118, top: 198; slides left -328px on detail) */}
            <div
              style={{
                left: 1118,
                top: 198,
                width: 280,
                transform: detailOpen ? 'translateX(-328px)' : 'translateX(0)',
                transition: 'transform 0.7s cubic-bezier(0.65, 0, 0.25, 1)',
              }}
              className="absolute z-30 space-y-5"
            >
              {/* Rolling Silkscreen Index */}
              <div className="flex items-baseline gap-2">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={frontIdx}
                    initial={{ y: 14, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -14, opacity: 0 }}
                    transition={{ duration: 0.22 }}
                    className="font-pixel text-3xl text-[#E63242]"
                  >
                    {String(frontIdx + 1).padStart(2, '0')}
                  </motion.span>
                </AnimatePresence>
                <span className="font-mono text-xs text-[#77777D]">
                  / {String(total).padStart(2, '0')}
                </span>
              </div>

              {/* 2-line Brutalist Archivo Title */}
              <div>
                <h2 className="font-display text-3xl uppercase leading-[0.95] tracking-tight text-[#F3F1EC]">
                  {frontProduct.name} <br />
                  <span className="text-[#C0C0C5] text-xl">{frontProduct.subtitle}</span>
                </h2>
                <div className="mt-3 h-[2px] w-16 bg-[#E63242]" />
              </div>

              {/* 2-line Sora Description */}
              <p className="line-clamp-2 text-xs leading-relaxed text-[#C0C0C5]">
                {frontProduct.description}
              </p>

              {/* JetBrains Mono Spec Rows */}
              <div className="space-y-2 border-y border-white/[0.08] py-3 font-mono text-[10px]">
                <div className="flex justify-between gap-2">
                  <span className="text-[#77777D]">MATERIAL</span>
                  <span className="truncate text-[#F3F1EC]">
                    {frontProduct.fabricDetails.split('·')[0].trim()}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#77777D]">ANIMA_SYNC</span>
                  <span className="text-[#E63242] font-bold">{frontProduct.animaSync}%</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#77777D]">SIZE</span>
                  <span className="text-[#F3F1EC]">{frontProduct.sizes.join(' / ')}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#77777D]">PRICE</span>
                  <span className="text-[#D6C9A7] font-bold">
                    {formatINR(frontProduct.priceInr)}
                  </span>
                </div>
              </div>

              {!detailOpen && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSize(frontProduct.sizes.includes('L') ? 'L' : frontProduct.sizes[0]);
                    setDetailOpen(true);
                  }}
                  className="inline-flex w-full items-center justify-center gap-2 bg-[#E63242] py-3 font-mono text-[11px] font-bold tracking-[0.2em] text-[#F3F1EC] hover:bg-[#c82332] transition-colors cursor-pointer"
                >
                  VIEW DETAILS <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              )}

              {/* Bottom Pager (← 01 / 12 →) */}
              <div className="flex items-center justify-between border border-[#262630] bg-[#111114]/90 px-3 py-2 font-mono text-[11px]">
                <button
                  type="button"
                  onClick={() => stepBy(-1)}
                  aria-label="Previous garment on rail"
                  className="p-1 text-[#C0C0C5] hover:text-[#E63242] cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <span className="text-[#C0C0C5]">
                  {String(frontIdx + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={() => stepBy(1)}
                  aria-label="Next garment on rail"
                  className="p-1 text-[#C0C0C5] hover:text-[#E63242] cursor-pointer"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* 3-Tab Detail Drawer (left: 1098, top: 118, width: 292px) */}
            <AnimatePresence>
              {detailOpen && (
                <motion.aside
                  initial={{ opacity: 0, x: 40 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 40 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  style={{ left: 1098, top: 118, width: 292 }}
                  className="absolute z-40 border border-[#E63242]/60 bg-[#0d0d11]/96 p-5 backdrop-blur-xl shadow-2xl space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                    <button
                      type="button"
                      onClick={() => setDetailOpen(false)}
                      className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] text-[#C0C0C5] hover:text-[#E63242] cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5 text-[#E63242]" />
                      BACK TO COLLECTION
                    </button>
                    <span className="font-pixel text-[10px] text-[#E63242]">
                      {String(frontIdx + 1).padStart(2, '0')}
                    </span>
                  </div>

                  {/* 3 Cross-Fading Visual Tabs */}
                  <div className="grid grid-cols-3 gap-1 font-mono text-[9px]">
                    {(
                      [
                        { id: 'hanger', label: '01 / HANGER' },
                        { id: 'weave', label: '02 / WEAVE' },
                        { id: 'hardware', label: '03 / DETAIL' },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setDetailTab(t.id)}
                        className={`border py-1.5 tracking-wider cursor-pointer transition-colors ${
                          detailTab === t.id
                            ? 'border-[#E63242] bg-[#E63242] text-[#F3F1EC] font-bold'
                            : 'border-[#25252e] bg-[#141418] text-[#C0C0C5] hover:border-[#C0C0C5]'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>

                  {/* Visual Preview Frame with Zoomed Weave / Hardware Macro */}
                  <div className="relative h-56 w-full overflow-hidden border border-[#22222a] bg-[#080808]">
                    <AnimatePresence mode="wait">
                      <motion.img
                        key={detailTab + frontProduct.id}
                        src={tabImage}
                        alt={`${frontProduct.name} ${detailTab}`}
                        initial={{ opacity: 0, scale: detailTab === 'hanger' ? 0.96 : 1.15 }}
                        animate={{ opacity: 1, scale: detailTab === 'hanger' ? 1 : 1.08 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className={`h-full w-full ${
                          detailTab === 'hanger' ? 'object-contain p-2' : 'object-cover'
                        }`}
                      />
                    </AnimatePresence>
                    <span className="absolute bottom-2 left-2 bg-black/80 px-2 py-0.5 font-mono text-[9px] text-[#D6C9A7]">
                      {detailTab === 'hanger'
                        ? 'STUDIO HANGER'
                        : detailTab === 'weave'
                          ? 'MACRO WEAVE'
                          : 'BORO / HARDWARE'}
                    </span>
                  </div>

                  {/* Size selector */}
                  <div className="grid grid-cols-4 gap-1.5">
                    {frontProduct.sizes.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setSelectedSize(sz)}
                        className={`border py-1.5 font-mono text-[10px] cursor-pointer ${
                          selectedSize === sz
                            ? 'border-[#E63242] bg-[#E63242] text-[#F3F1EC] font-bold'
                            : 'border-[#262630] bg-[#111114] text-[#C0C0C5]'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>

                  <p className="border-l-2 border-[#E63242] pl-2.5 font-mono text-[10px] text-[#D6C9A7]">
                    {frontProduct.jinkiNote}
                  </p>

                  <button
                    type="button"
                    onClick={handleAddToBag}
                    className={`flex w-full items-center justify-center gap-2 py-3 font-mono text-[11px] font-bold tracking-[0.18em] transition-colors cursor-pointer ${
                      addedFeedback
                        ? 'bg-[#D6C9A7] text-[#080808]'
                        : 'bg-[#E63242] text-[#F3F1EC] hover:bg-[#c82332]'
                    }`}
                  >
                    {addedFeedback ? (
                      <>
                        <Check className="h-4 w-4" />
                        ADDED TO BAG ✓
                      </>
                    ) : (
                      `ADD TO BAG — ${formatINR(frontProduct.priceInr)} →`
                    )}
                  </button>

                  <Link
                    to={`/try-on?sku=${encodeURIComponent(frontProduct.name)}`}
                    className="flex w-full items-center justify-center gap-1.5 border border-[#E63242]/60 bg-[#17171C] py-2.5 font-mono text-[10px] font-bold tracking-[0.18em] text-[#F3F1EC] hover:bg-[#E63242] transition-colors"
                  >
                    TRY ON ME ↗
                  </Link>
                </motion.aside>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}
    </section>
  );
};
