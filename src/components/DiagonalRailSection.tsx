import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/format';
import { RAIL_CUTOUT_META } from '../data/railCutoutMeta';
import type { Product, Size } from '../types';

const SLOT_X = [352, 445, 515, 578, 635, 688, 736, 780, 820, 856, 888, 918];
const SLOT_SCALE = [1.0, 0.89, 0.78, 0.68, 0.59, 0.51, 0.44, 0.38, 0.32, 0.28, 0.24, 0.21];

function railY(x: number): number {
  return 5 + 0.641 * (x - 330);
}

type DetailTab = 'hanger' | 'weave' | 'hardware';

export const DiagonalRailSection: React.FC = () => {
  const { products, addToCart } = useStore();
  const railItems = useMemo(() => products.slice(0, 12), [products]);
  const total = railItems.length;

  const [frontIdx, setFrontIdx] = useState(0);
  const [wrappingIds, setWrappingIds] = useState<number[]>([]);
  const [hoveredSlot, setHoveredSlot] = useState<number | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailTab, setDetailTab] = useState<DetailTab>('hanger');
  const [selectedSize, setSelectedSize] = useState<Size>('L');
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [stageScale, setStageScale] = useState(1);
  const [isMobile, setIsMobile] = useState(false);

  const stageWrapRef = useRef<HTMLDivElement>(null);
  const frontIdxRef = useRef(0);
  const lastStepTimeRef = useRef(0);
  const touchStartXRef = useRef<number | null>(null);
  const stepTimerRef = useRef<number | null>(null);

  useEffect(() => {
    frontIdxRef.current = frontIdx;
  }, [frontIdx]);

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
    (delta: number, bypassThrottle = false) => {
      if (total === 0) return;
      const now = performance.now();
      if (!bypassThrottle && now - lastStepTimeRef.current < 95) return;
      lastStepTimeRef.current = now;
      const cur = frontIdxRef.current;
      const next = (cur + delta + total) % total;
      const wrapped = delta > 0 ? cur : next;
      frontIdxRef.current = next;
      setWrappingIds((prev) => (prev.includes(wrapped) ? prev : [...prev, wrapped]));
      setFrontIdx(next);
      setAddedFeedback(false);
      window.setTimeout(() => {
        setWrappingIds((prev) => prev.filter((id) => id !== wrapped));
      }, 90);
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
        stepBy(1, true);
        remaining -= 1;
        if (remaining <= 0 && stepTimerRef.current) {
          window.clearInterval(stepTimerRef.current);
          stepTimerRef.current = null;
        }
      }, 120);
    },
    [stepBy]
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

  const frontMeta = RAIL_CUTOUT_META[frontProduct.id];
  const frontCutout = frontMeta?.src ?? frontProduct.primaryImage;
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
          'radial-gradient(65% 75% ellipse at 78% 42%, rgba(57, 13, 25, 0.35) 0%, transparent 72%), #080808',
      }}
      className="relative min-h-[820px] w-full overflow-hidden border-t border-[rgba(213,201,186,0.14)] text-[#F2F0ED] select-none"
    >
      {/* Subtle Topographic Grid Ticks */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'radial-gradient(rgba(184,184,184,0.3) 1px, transparent 1px)',
          backgroundSize: '42px 42px',
        }}
      />

      {/* Top Section Header Telemetry */}
      <div className="relative z-30 mx-auto flex max-w-[1440px] items-center justify-between px-4 sm:px-8 pt-20 font-mono text-[10px] tracking-[0.26em] text-[#B8B8B8]">
        <div>
          <span className="text-[#8D2338] font-medium">03 // SHOP — THE RAIL</span>
          <span className="ml-4 hidden md:inline text-[#D5C9BA]">
            12-PIECE DROP_001 ARCHIVE · SWIPE / ARROWS / CLICK GARMENT
          </span>
        </div>
        <span className="text-[#D5C9BA]">DROP_001 // ATELIER RAIL</span>
      </div>

      {/* MOBILE (< 768px) RESPONSIVE HANGER STAGE */}
      {isMobile ? (
        <div className="relative z-20 flex flex-col px-4 pt-6 pb-12 space-y-6">
          <div className="relative flex flex-col items-center justify-center border border-[rgba(213,201,186,0.16)] bg-[#080808] p-5">
            {/* Mini brushed silver rail bar */}
            <div className="mb-2 h-1.5 w-3/4 bg-gradient-to-r from-[#F2F0ED] via-[#B8B8B8] to-[#390D19] relative">
              <div className="absolute inset-x-0 top-0 h-[1px] bg-[#8D2338]" />
            </div>
            <img
              src={frontCutout}
              alt={frontProduct.name}
              className="h-[340px] w-auto object-contain drop-shadow-[0_24px_30px_rgba(0,0,0,0.9)]"
            />
          </div>

          <div className="space-y-4 border border-[rgba(213,201,186,0.16)] bg-[#390D19]/35 p-5">
            <div className="flex items-baseline justify-between">
              <span className="font-pixel text-xl text-[#8D2338]">
                {String(frontIdx + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
              </span>
              <span className="font-mono text-sm font-bold text-[#F2F0ED]">
                {formatINR(frontProduct.priceInr)}
              </span>
            </div>
            <h2 className="font-garment text-2xl uppercase tracking-tight">
              {frontProduct.name} // {frontProduct.subtitle}
            </h2>
            <p className="text-xs leading-relaxed text-[#D5C9BA]">{frontProduct.description}</p>
            <div className="flex items-center justify-between gap-2 pt-2">
              <button
                type="button"
                onClick={() => stepBy(-1)}
                className="border border-[rgba(213,201,186,0.2)] px-4 py-2.5 font-mono text-xs cursor-pointer"
              >
                ← PREV
              </button>
              <button
                type="button"
                onClick={handleAddToBag}
                className="flex-1 bg-[#8D2338] py-2.5 font-mono text-xs font-bold tracking-[0.16em] text-[#F2F0ED] cursor-pointer"
              >
                {addedFeedback ? 'ADDED TO BAG ✓' : `ADD TO BAG →`}
              </button>
              <button
                type="button"
                onClick={() => stepBy(1)}
                className="border border-[rgba(213,201,186,0.2)] px-4 py-2.5 font-mono text-xs cursor-pointer"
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
              <span className="font-pixel text-[11px] text-[#8D2338]">
                {String(frontIdx + 1).padStart(2, '0')}
              </span>
              <div className="relative my-3 w-[1px] flex-1 bg-[rgba(213,201,186,0.2)]">
                <div
                  className="absolute top-0 left-0 w-full bg-[#8D2338] transition-all duration-300"
                  style={{ height: `${((frontIdx + 1) / total) * 100}%` }}
                />
              </div>
              <span className="font-pixel text-[11px] text-[#B8B8B8]">
                {String(total).padStart(2, '0')}
              </span>
            </div>

            {/* Diagonal Brushed-Silver Rail Tube + Oxblood Trim Line */}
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
                  <stop offset="0%" stopColor="#F2F0ED" />
                  <stop offset="48%" stopColor="#B8B8B8" />
                  <stop offset="100%" stopColor="#390D19" />
                </linearGradient>
              </defs>
              <circle cx="250" cy={railY(250)} r="11" fill="#080808" stroke="#B8B8B8" strokeWidth="1.5" />
              <polygon
                points={`250,${railY(250) - 9} 1062,${railY(1062) - 4} 1062,${railY(1062) + 4} 250,${railY(250) + 9}`}
                fill="url(#steelTube)"
              />
              <line
                x1="250"
                y1={railY(250) - 9}
                x2="1062"
                y2={railY(1062) - 4}
                stroke="#8D2338"
                strokeWidth="1.5"
                opacity="0.92"
              />
              <circle cx="1062" cy={railY(1062)} r="5" fill="#B8B8B8" />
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
              const metric = RAIL_CUTOUT_META[item.id];
              const cutoutSrc = metric?.src ?? item.primaryImage;
              const renderH = metric ? metric.targetHeight : 550;
              const renderW = metric
                ? Math.round(renderH * (metric.width / metric.height))
                : 390;
              const anchorPxY = metric
                ? Math.round(metric.topOpaqueY * (renderH / metric.height))
                : 4;
              const hookAnchorPxX = metric
                ? Math.round(metric.hookAnchorX * renderW)
                : Math.round(renderW * 0.5);

              const isWrapping = wrappingIds.includes(idx);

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
                    left: finalX - hookAnchorPxX,
                    top: hookY,
                    width: renderW,
                    zIndex: 100 - slot,
                    transformOrigin: `${hookAnchorPxX}px 0px`,
                    transform: `scale(${effScale}) rotate(${hoverRot}deg)`,
                    opacity: isWrapping ? 0 : detailOpen && !isFront ? 0.55 : 1,
                    filter:
                      detailOpen && !isFront
                        ? 'blur(7px) brightness(0.75)'
                        : isFront
                          ? 'drop-shadow(0 24px 36px rgba(0,0,0,0.92))'
                          : `brightness(${Math.max(0.42, 1 - slot * 0.055)}) drop-shadow(0 16px 24px rgba(0,0,0,0.85))`,
                    transition: isWrapping
                      ? 'none'
                      : detailOpen
                        ? 'left 0.7s cubic-bezier(0.65, 0, 0.25, 1), top 0.7s cubic-bezier(0.65, 0, 0.25, 1), transform 0.7s cubic-bezier(0.65, 0, 0.25, 1), opacity 0.45s ease, filter 0.45s ease'
                        : 'left 0.52s cubic-bezier(0.2, 0.75, 0.2, 1), top 0.52s cubic-bezier(0.2, 0.75, 0.2, 1), transform 0.52s cubic-bezier(0.2, 0.75, 0.2, 1), opacity 0.35s ease, filter 0.4s ease',
                  }}
                  className="cursor-pointer focus:outline-none"
                >
                  {/* Brushed-Silver Hook & Crossbar locked into collar/waistband */}
                  <svg
                    width="160"
                    height="38"
                    viewBox="0 0 160 38"
                    style={{ marginLeft: hookAnchorPxX - 80 }}
                    className="block relative z-10 pointer-events-none"
                    fill="none"
                  >
                    <path
                      d="M80 1 C85 1 88 6 83 10 L80 16"
                      stroke="#F2F0ED"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                    />
                    <path
                      d="M80 16 L16 33 C11 34.5 13 37 18 37 L142 37 C147 37 149 34.5 144 33 Z"
                      fill="#0c0c10"
                      stroke="#B8B8B8"
                      strokeWidth="1.6"
                    />
                    <rect x="75" y="16" width="10" height="4" fill="#8D2338" />
                  </svg>

                  {/* Normalized trimmed alpha cutout tucked 14px inside hanger bar */}
                  <img
                    src={cutoutSrc}
                    alt={item.name}
                    draggable={false}
                    style={{
                      width: renderW,
                      height: renderH,
                      marginTop: -(anchorPxY + 14),
                    }}
                    className="block object-contain pointer-events-none relative z-20"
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
                    className="font-pixel text-3xl text-[#8D2338]"
                  >
                    {String(frontIdx + 1).padStart(2, '0')}
                  </motion.span>
                </AnimatePresence>
                <span className="font-mono text-xs text-[#B8B8B8]">
                  / {String(total).padStart(2, '0')}
                </span>
              </div>

              {/* 2-line Chakra Petch Garment Title */}
              <div>
                <h2 className="font-garment text-3xl uppercase leading-[0.95] tracking-tight text-[#F2F0ED]">
                  {frontProduct.name} <br />
                  <span className="text-[#D5C9BA] text-lg font-sans-body font-medium">{frontProduct.subtitle}</span>
                </h2>
                <div className="mt-3 h-[2px] w-16 bg-[#8D2338]" />
              </div>

              {/* 2-line Plus Jakarta Sans Description */}
              <p className="line-clamp-2 text-xs leading-relaxed text-[#D5C9BA]">
                {frontProduct.description}
              </p>

              {/* JetBrains Mono Spec Rows */}
              <div className="space-y-2 border-y border-[rgba(213,201,186,0.14)] py-3 font-mono text-[10px]">
                <div className="flex justify-between gap-2">
                  <span className="text-[#B8B8B8]">MATERIAL</span>
                  <span className="truncate text-[#F2F0ED]">
                    {frontProduct.fabricDetails.split('·')[0].trim()}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#B8B8B8]">CRAFT_GRADE</span>
                  <span className="text-[#8D2338] font-bold">{frontProduct.animaSync}%</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#B8B8B8]">SIZE</span>
                  <span className="text-[#F2F0ED]">{frontProduct.sizes.join(' / ')}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#B8B8B8]">PRICE</span>
                  <span className="text-[#D5C9BA] font-bold">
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
                  className="inline-flex w-full items-center justify-center gap-2 bg-[#8D2338] border border-[#8D2338] py-3 font-mono text-[11px] font-bold tracking-[0.2em] text-[#F2F0ED] hover:bg-[#390D19] transition-colors cursor-pointer"
                >
                  VIEW DETAILS <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              )}

              {/* Bottom Pager (← 01 / 12 →) */}
              <div className="flex items-center justify-between border border-[rgba(213,201,186,0.18)] bg-[#080808] px-3 py-2 font-mono text-[11px]">
                <button
                  type="button"
                  onClick={() => stepBy(-1)}
                  aria-label="Previous garment on rail"
                  className="p-1 text-[#B8B8B8] hover:text-[#F2F0ED] cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <span className="text-[#D5C9BA]">
                  {String(frontIdx + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={() => stepBy(1)}
                  aria-label="Next garment on rail"
                  className="p-1 text-[#B8B8B8] hover:text-[#F2F0ED] cursor-pointer"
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
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  style={{ left: 1098, top: 118, width: 292 }}
                  className="absolute z-40 border border-[rgba(213,201,186,0.22)] bg-[#080808] p-5 space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-[rgba(213,201,186,0.14)] pb-3">
                    <button
                      type="button"
                      onClick={() => setDetailOpen(false)}
                      className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] text-[#D5C9BA] hover:text-[#F2F0ED] cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5 text-[#8D2338]" />
                      BACK TO COLLECTION
                    </button>
                    <span className="font-pixel text-[10px] text-[#8D2338]">
                      {String(frontIdx + 1).padStart(2, '0')}
                    </span>
                  </div>

                  {/* 3 Cross-Fading Visual Tabs */}
                  <div className="grid grid-cols-3 gap-1 font-mono text-[8px]">
                    {(
                      [
                        { id: 'hanger', label: '01 / GARMENT' },
                        { id: 'weave', label: '02 / WEAVE' },
                        { id: 'hardware', label: '03 / HARDWARE' },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setDetailTab(t.id)}
                        className={`border py-1.5 tracking-wider cursor-pointer transition-colors ${
                          detailTab === t.id
                            ? 'border-[#8D2338] bg-[#8D2338] text-[#F2F0ED] font-bold'
                            : 'border-[rgba(213,201,186,0.14)] bg-[#390D19]/35 text-[#D5C9BA] hover:border-[#D5C9BA]'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>

                  {/* Visual Preview Frame with Zoomed Weave / Hardware Macro */}
                  <div className="relative h-56 w-full overflow-hidden border border-[rgba(213,201,186,0.14)] bg-[#080808]">
                    <AnimatePresence mode="wait">
                      <motion.img
                        key={detailTab + frontProduct.id}
                        src={tabImage}
                        alt={`${frontProduct.name} ${detailTab}`}
                        initial={{ opacity: 0, scale: detailTab === 'hanger' ? 0.96 : 1.12 }}
                        animate={{ opacity: 1, scale: detailTab === 'hanger' ? 1 : 1.06 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className={`h-full w-full ${
                          detailTab === 'hanger' ? 'object-contain p-2' : 'object-cover'
                        }`}
                      />
                    </AnimatePresence>
                    <span className="absolute bottom-2 left-2 bg-[#080808]/90 px-2 py-0.5 font-mono text-[9px] text-[#D5C9BA]">
                      {detailTab === 'hanger'
                        ? '01 / ON GARMENT'
                        : detailTab === 'weave'
                          ? '02 / FABRIC WEAVE'
                          : '03 / HARDWARE DETAIL'}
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
                            ? 'border-[#8D2338] bg-[#8D2338] text-[#F2F0ED] font-bold'
                            : 'border-[rgba(213,201,186,0.16)] bg-[#080808] text-[#D5C9BA]'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>

                  <p className="border-l-2 border-[#8D2338] pl-2.5 font-mono text-[10px] text-[#D5C9BA]">
                    {frontProduct.jinkiNote}
                  </p>

                  <button
                    type="button"
                    onClick={handleAddToBag}
                    className={`flex w-full items-center justify-center gap-2 py-3 font-mono text-[11px] font-bold tracking-[0.18em] transition-colors cursor-pointer ${
                      addedFeedback
                        ? 'bg-[#D5C9BA] text-[#080808]'
                        : 'bg-[#8D2338] text-[#F2F0ED] hover:bg-[#390D19] border border-[#8D2338]'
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
                    className="flex w-full items-center justify-center gap-1.5 border border-[#8D2338] bg-[#390D19]/40 py-2.5 font-mono text-[10px] font-bold tracking-[0.18em] text-[#F2F0ED] hover:bg-[#8D2338] transition-colors"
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
