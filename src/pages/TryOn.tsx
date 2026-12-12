import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeftRight,
  ArrowRight,
  Check,
  Download,
  RotateCcw,
  ScanLine,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { GlitchDisplayText } from '../components/GlitchDisplayText';
import { formatINR } from '../utils/format';
import {
  analyzeSubject,
  DEFAULT_MICRO_TUNE,
  loadImageEl,
  renderPrecisionTryOn,
  type AnalyzedSubject,
  type FitPreference,
  type MicroTuneSliders,
} from '../utils/precisionTryOnRenderer';
import type { Product, Size } from '../types';

type RackFilter = 'ALL' | 'UPPER' | 'BOTTOMS' | 'HEADWEAR';
type SlotKey = 'upper' | 'lower' | 'headwear';

const SCAN_MESSAGES = [
  '01 // MAPPING BODY ANATOMY & SILHOUETTE',
  '02 // CALIBRATING 16×16 CYLINDRICAL MESH',
  '03 // MATCHING LIGHTING & ARM OCCLUSION',
];

const MODEL_PRESETS = [
  {
    id: 'model-01',
    label: 'MODEL_01 // STUDIO STANCE',
    src: '/assets/campaign/model-hoodie-front.jpg',
  },
  {
    id: 'model-02',
    label: 'MODEL_02 // CONCRETE CORRIDOR',
    src: '/assets/campaign/corridor-trio.jpg',
  },
];

function getSlotForProduct(p: Product): SlotKey {
  if (p.filterGroup === 'BOTTOMS') return 'lower';
  if (p.filterGroup === 'HARDWARE') return 'headwear';
  return 'upper';
}

async function resizeImageToDataUrl(src: string | File, maxHeight = 1440): Promise<string> {
  const img = new Image();
  img.crossOrigin = 'anonymous';

  const objectUrl = src instanceof File ? URL.createObjectURL(src) : src;
  try {
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Failed to load photo.'));
      img.src = objectUrl;
    });

    const scale = img.naturalHeight > maxHeight ? maxHeight / img.naturalHeight : 1;
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D unavailable.');
    ctx.drawImage(img, 0, 0, w, h);

    return canvas.toDataURL('image/jpeg', 0.92);
  } finally {
    if (src instanceof File) URL.revokeObjectURL(objectUrl);
  }
}

export const TryOn: React.FC = () => {
  const { products, addToCart } = useStore();
  const [searchParams] = useSearchParams();

  const [rackFilter, setRackFilter] = useState<RackFilter>('ALL');
  const [fitPreference, setFitPreference] = useState<FitPreference>('OVERSIZED_BOXY');
  const [sliders, setSliders] = useState<MicroTuneSliders>(DEFAULT_MICRO_TUNE);
  const [equipped, setEquipped] = useState<Record<SlotKey, Product | null>>({
    upper: null,
    lower: null,
    headwear: null,
  });
  const [slotSizes, setSlotSizes] = useState<Record<SlotKey, Size>>({
    upper: 'L',
    lower: 'L',
    headwear: 'L',
  });

  const [personPhoto, setPersonPhoto] = useState<string | null>(null);
  const [personImgEl, setPersonImgEl] = useState<HTMLImageElement | null>(null);
  const [subject, setSubject] = useState<AnalyzedSubject | null>(null);
  const [activePresetId, setActivePresetId] = useState<string | null>('model-01');
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [splitPct, setSplitPct] = useState(50);
  const [isDraggingSplit, setIsDraggingSplit] = useState(false);

  const [scanning, setScanning] = useState(false);
  const [scanStep, setScanStep] = useState(0);
  const [addedOutfit, setAddedOutfit] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const comparatorRef = useRef<HTMLDivElement>(null);

  // Auto-equip garment from ?sku= or ?id= deep link
  useEffect(() => {
    const skuParam = searchParams.get('sku')?.toUpperCase();
    const idParam = searchParams.get('id')?.toLowerCase();
    if (!skuParam && !idParam) return;

    const match = products.find(
      (p) =>
        (skuParam && p.name.toUpperCase() === skuParam) ||
        (idParam && (p.id.toLowerCase() === idParam || p.slug.toLowerCase() === idParam))
    );
    if (match) {
      const slot = getSlotForProduct(match);
      setEquipped((prev) => ({ ...prev, [slot]: match }));
    }
  }, [searchParams, products]);

  // Cycle laser scan messages
  useEffect(() => {
    if (!scanning) return;
    const id = window.setInterval(() => {
      setScanStep((s) => (s + 1) % SCAN_MESSAGES.length);
    }, 320);
    return () => window.clearInterval(id);
  }, [scanning]);

  const filteredRack = useMemo(() => {
    if (rackFilter === 'ALL') return products;
    if (rackFilter === 'UPPER') {
      return products.filter((p) => p.filterGroup === 'OUTERWEAR' || p.filterGroup === 'TOPS');
    }
    if (rackFilter === 'BOTTOMS') {
      return products.filter((p) => p.filterGroup === 'BOTTOMS');
    }
    return products.filter((p) => p.filterGroup === 'HARDWARE');
  }, [products, rackFilter]);

  const equippedList = useMemo(() => {
    const out: Array<{ slot: SlotKey; product: Product; size: Size }> = [];
    (['upper', 'lower', 'headwear'] as SlotKey[]).forEach((slot) => {
      const p = equipped[slot];
      if (p) out.push({ slot, product: p, size: slotSizes[slot] });
    });
    return out;
  }, [equipped, slotSizes]);

  const combinedInr = useMemo(
    () => equippedList.reduce((sum, item) => sum + item.product.priceInr, 0),
    [equippedList]
  );

  const animaFitRating = useMemo(() => {
    if (equippedList.length === 0) return 0;
    const avg =
      equippedList.reduce((sum, item) => sum + item.product.animaSync, 0) / equippedList.length;
    return Math.round(avg);
  }, [equippedList]);

  const runAnalysis = useCallback(async (dataUrl: string, withLaserSweep = true) => {
    setScanStep(0);
    if (withLaserSweep) setScanning(true);

    try {
      const img = await loadImageEl(dataUrl);
      const [analyzed] = await Promise.all([
        analyzeSubject(img, dataUrl),
        withLaserSweep ? new Promise((r) => window.setTimeout(r, 900)) : Promise.resolve(),
      ]);
      setPersonImgEl(img);
      setSubject(analyzed);
      return { img, analyzed };
    } finally {
      if (withLaserSweep) setScanning(false);
    }
  }, []);

  // Load MODEL_01 // STUDIO STANCE by default on mount
  useEffect(() => {
    let cancelled = false;
    resizeImageToDataUrl(MODEL_PRESETS[0].src, 1440)
      .then((dataUrl) => {
        if (!cancelled) {
          setPersonPhoto(dataUrl);
          void runAnalysis(dataUrl, false);
        }
      })
      .catch(() => {
        // Keep dropzone available if preset fails
      });
    return () => {
      cancelled = true;
    };
  }, [runAnalysis]);

  // Real-time 60fps 16x16 mesh re-render when sliders, fit, or equipped items change
  useEffect(() => {
    if (!personImgEl || !subject) return;
    if (equippedList.length === 0) {
      setResultImage(null);
      return;
    }

    let cancelled = false;
    renderPrecisionTryOn(
      personImgEl,
      subject,
      equippedList.map(({ slot, product }) => ({ slot, product })),
      fitPreference,
      sliders
    )
      .then((renderedUrl) => {
        if (!cancelled) setResultImage(renderedUrl);
      })
      .catch(() => {
        // Ignore transient render cancel
      });

    return () => {
      cancelled = true;
    };
  }, [personImgEl, subject, equippedList, fitPreference, sliders]);

  const handleFileSelected = async (file: File) => {
    if (file.size > 15 * 1024 * 1024) return;
    const dataUrl = await resizeImageToDataUrl(file, 1440);
    setPersonPhoto(dataUrl);
    setActivePresetId(null);
    setResultImage(null);
    setSliders(DEFAULT_MICRO_TUNE);
    await runAnalysis(dataUrl, true);
  };

  const handleLoadPreset = async (presetId: string, presetSrc: string) => {
    const dataUrl = await resizeImageToDataUrl(presetSrc, 1440);
    setPersonPhoto(dataUrl);
    setActivePresetId(presetId);
    setResultImage(null);
    setSliders(DEFAULT_MICRO_TUNE);
    await runAnalysis(dataUrl, true);
  };

  const handleFitOutfitOnModel = async () => {
    if (!personPhoto) return;
    const res = await runAnalysis(personPhoto, true);
    if (res && equippedList.length > 0) {
      const rendered = await renderPrecisionTryOn(
        res.img,
        res.analyzed,
        equippedList.map(({ slot, product }) => ({ slot, product })),
        fitPreference,
        sliders
      );
      setResultImage(rendered);
      setSplitPct(50);
    }
  };

  const handleDownloadFit = async () => {
    const src = resultImage ?? personPhoto;
    if (!src) return;
    const img = new Image();
    img.src = src;
    await new Promise<void>((resolve) => {
      img.onload = () => resolve();
    });
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(img, 0, 0);

    const pad = Math.max(16, Math.round(canvas.width * 0.025));
    ctx.fillStyle = 'rgba(8, 8, 8, 0.82)';
    ctx.fillRect(pad, canvas.height - pad - 34, 240, 34);
    ctx.strokeStyle = '#E63242';
    ctx.lineWidth = 2;
    ctx.strokeRect(pad, canvas.height - pad - 34, 240, 34);
    ctx.fillStyle = '#F3F1EC';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('NOSMITH.EXE // DROP_001', pad + 14, canvas.height - pad - 12);

    const link = document.createElement('a');
    link.download = 'nosmith-tryon-fit.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const handleAddOutfitToBag = () => {
    if (equippedList.length === 0) return;
    equippedList.forEach(({ product, size }) => {
      addToCart(product, product.colors[0], size, 1, {
        sourceEl: stageRef.current,
        openDrawer: false,
      });
    });
    setAddedOutfit(true);
    window.setTimeout(() => setAddedOutfit(false), 2000);
  };

  const updateSplitFromClientX = useCallback((clientX: number) => {
    const el = comparatorRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplitPct(Math.max(4, Math.min(96, pct)));
  }, []);

  useEffect(() => {
    if (!isDraggingSplit) return;
    const onMove = (e: PointerEvent) => updateSplitFromClientX(e.clientX);
    const onUp = () => setIsDraggingSplit(false);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [isDraggingSplit, updateSplitFromClientX]);

  return (
    <div className="min-h-screen bg-[#080808] pt-24 pb-16 text-[#F3F1EC]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Chamber Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#1d1d24] pb-5">
          <div>
            <p className="font-mono text-[10px] tracking-[0.28em] text-[#E63242]">
              SECTOR: ABYSS_01 // GEMINI 2.5 FLASH + MEDIAPIPE 16×16 MESH WARPER [BETA]
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-3">
              <GlitchDisplayText
                text="VIRTUAL FITTING CHAMBER"
                as="h1"
                delayIndex={0}
                className="font-syne text-3xl sm:text-4xl lg:text-5xl uppercase tracking-tight"
              />
              <span className="border border-[#E63242] bg-[#E63242]/15 px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.2em] text-[#E63242]">
                BETA
              </span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] tracking-[0.18em]">
            <span className="border border-[#262630] bg-[#111114] px-3 py-1.5 text-[#D6C9A7]">
              MULTI-SLOT: UPPER + LOWER + HEADWEAR
            </span>
            <Link
              to="/shop"
              className="border border-[#262630] bg-[#111114] px-3 py-1.5 text-[#C0C0C5] hover:border-[#E63242]"
            >
              CATALOG (12) →
            </Link>
          </div>
        </div>

        {/* 3-Column Cyber-Fitting Workspace */}
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* LEFT COLUMN: DROP_001 GARMENT RACK (330px) */}
          <aside className="w-full lg:w-[330px] shrink-0 border border-[#202028] bg-[#111114] p-4 space-y-4">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <span className="font-mono text-[11px] font-bold tracking-[0.2em] text-[#F3F1EC]">
                DROP_001 RACK
              </span>
              <span className="font-pixel text-[11px] text-[#E63242]">12 SKUS</span>
            </div>

            {/* Rack Filter Pills */}
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'ALL', label: 'ALL [12]' },
                  { id: 'UPPER', label: 'TOPS & OUTER' },
                  { id: 'BOTTOMS', label: 'BOTTOMS' },
                  { id: 'HEADWEAR', label: 'HEADWEAR' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setRackFilter(f.id)}
                  className={`border px-2.5 py-1 font-mono text-[9px] tracking-[0.14em] cursor-pointer transition-colors ${
                    rackFilter === f.id
                      ? 'border-[#E63242] bg-[#E63242] text-[#F3F1EC] font-bold'
                      : 'border-[#272731] bg-[#080808] text-[#C0C0C5] hover:border-[#C0C0C5]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* Fit Silhouette Selector */}
            <div className="space-y-1.5 border-y border-white/[0.06] py-3">
              <span className="block font-mono text-[9px] tracking-[0.2em] text-[#77777D]">
                FIT SILHOUETTE
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'OVERSIZED_BOXY', label: 'OVERSIZED' },
                    { id: 'TRUE_TO_SIZE', label: 'TRUE FIT' },
                    { id: 'CROPPED', label: 'CROPPED' },
                  ] as const
                ).map((fp) => (
                  <button
                    key={fp.id}
                    type="button"
                    onClick={() => setFitPreference(fp.id)}
                    className={`border py-1.5 font-mono text-[9px] tracking-wider cursor-pointer ${
                      fitPreference === fp.id
                        ? 'border-[#E63242] bg-[#E63242]/20 text-[#F3F1EC] font-bold'
                        : 'border-[#25252e] bg-[#080808] text-[#9a9aa2]'
                    }`}
                  >
                    {fp.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Scrollable Garment List */}
            <div className="max-h-[520px] overflow-y-auto space-y-2.5 pr-1">
              {filteredRack.map((item) => {
                const slot = getSlotForProduct(item);
                const isEquipped = equipped[slot]?.id === item.id;
                return (
                  <div
                    key={item.id}
                    className={`flex items-center gap-3 border p-2.5 transition-colors ${
                      isEquipped
                        ? 'border-[#E63242] bg-[#181820]'
                        : 'border-[#22222a] bg-[#0a0a0e] hover:border-[#3c3c48]'
                    }`}
                  >
                    <img
                      src={item.primaryImage}
                      alt={item.name}
                      className="h-16 w-12 shrink-0 object-contain bg-[#111114] p-1"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-garment text-sm uppercase truncate text-[#F3F1EC]">
                          {item.name}
                        </span>
                        {isEquipped && (
                          <span className="bg-[#E63242] px-1.5 py-0.5 font-mono text-[8px] font-bold text-[#F3F1EC]">
                            EQUIPPED
                          </span>
                        )}
                      </div>
                      <p className="font-mono text-[10px] text-[#77777D] truncate">
                        {slot.toUpperCase()} · {formatINR(item.priceInr)}
                      </p>
                      <div className="mt-2 flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setEquipped((prev) => ({
                              ...prev,
                              [slot]: isEquipped ? null : item,
                            }))
                          }
                          className={`flex-1 py-1 font-mono text-[9px] tracking-[0.14em] cursor-pointer ${
                            isEquipped
                              ? 'border border-[#E63242] text-[#E63242] hover:bg-[#E63242] hover:text-[#F3F1EC]'
                              : 'bg-[#1a1a22] text-[#F3F1EC] hover:bg-[#E63242]'
                          }`}
                        >
                          {isEquipped ? 'CLEAR SLOT' : 'EQUIP'}
                        </button>
                        <select
                          aria-label={`Size for ${item.name}`}
                          value={slotSizes[slot]}
                          onChange={(e) =>
                            setSlotSizes((prev) => ({
                              ...prev,
                              [slot]: e.target.value as Size,
                            }))
                          }
                          className="border border-[#2b2b34] bg-[#080808] px-1.5 py-1 font-mono text-[9px] text-[#D6C9A7]"
                        >
                          {item.sizes.map((sz) => (
                            <option key={sz} value={sz}>
                              {sz}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </aside>

          {/* CENTER STAGE: MODEL PRESETS, LASER SCAN & 16x16 BEFORE/AFTER COMPARATOR */}
          <main ref={stageRef} className="w-full flex-1 space-y-4">
            {/* Sample Model Presets + Reset */}
            <div className="flex flex-wrap items-center justify-between gap-2 border border-[#202028] bg-[#111114] p-3">
              <div className="flex flex-wrap items-center gap-2">
                {MODEL_PRESETS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleLoadPreset(m.id, m.src)}
                    className={`border px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] transition-colors cursor-pointer ${
                      activePresetId === m.id
                        ? 'border-[#E63242] bg-[#E63242]/15 text-[#F3F1EC]'
                        : 'border-[#2b2b34] bg-[#080808] text-[#D6C9A7] hover:border-[#E63242]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              {personPhoto && (
                <button
                  type="button"
                  onClick={() => setSliders(DEFAULT_MICRO_TUNE)}
                  className="inline-flex items-center gap-1 border border-[#2b2b34] bg-[#080808] px-2.5 py-1.5 font-mono text-[10px] text-[#C0C0C5] hover:border-[#E63242] cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  RESET TUNE
                </button>
              )}
            </div>

            {/* Sleek Equipped Garment & Engine Telemetry HUD Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border border-[#202028] bg-[#0c0c10] px-3.5 py-2.5">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] tracking-[0.14em]">
                <span className="text-[#77777D]">EQUIPPED:</span>
                {equippedList.length === 0 ? (
                  <span className="text-[#55555e]">NONE — EQUIP GARMENTS FROM RACK</span>
                ) : (
                  equippedList.map(({ slot, product }, idx) => (
                    <span
                      key={slot}
                      className="inline-flex items-center gap-1.5 border border-[#E63242]/50 bg-[#E63242]/10 px-2 py-0.5 text-[#F3F1EC]"
                    >
                      {idx > 0 && <span className="text-[#E63242]">+</span>}
                      {product.name} ({slotSizes[slot]})
                    </span>
                  ))
                )}
              </div>
              <span className="font-mono text-[10px] tracking-[0.16em] text-[#D6C9A7]">
                {subject ? subject.engineLabel : 'CALIBRATING SUBJECT...'}
              </span>
            </div>

            {/* Main Viewport Box */}
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const file = e.dataTransfer.files?.[0];
                if (file) void handleFileSelected(file);
              }}
              className="relative min-h-[520px] w-full overflow-hidden border border-[#24242c] bg-[#080808] flex items-center justify-center"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleFileSelected(file);
                }}
              />

              {!personPhoto ? (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex flex-col items-center justify-center gap-4 p-10 text-center cursor-pointer group"
                >
                  <div className="flex h-16 w-16 items-center justify-center border border-[#E63242]/60 bg-[#111114] group-hover:bg-[#E63242] transition-colors">
                    <Upload className="h-6 w-6 text-[#E63242] group-hover:text-[#F3F1EC]" />
                  </div>
                  <div>
                    <p className="font-garment text-xl uppercase tracking-wide text-[#F3F1EC]">
                      UPLOAD FULL-BODY PHOTO
                    </p>
                    <p className="mt-1 font-mono text-[10px] tracking-[0.2em] text-[#77777D]">
                      DRAG &amp; DROP OR CLICK · JPG / PNG / WEBP UP TO 15MB
                    </p>
                  </div>
                </button>
              ) : resultImage ? (
                /* Interactive Before / After Split-Screen Comparator */
                <div
                  ref={comparatorRef}
                  onPointerDown={(e) => {
                    setIsDraggingSplit(true);
                    updateSplitFromClientX(e.clientX);
                  }}
                  className="relative h-[560px] w-full select-none cursor-ew-resize overflow-hidden"
                >
                  {/* Right Layer: 16x16 Warped & Shaded Outfit Composite */}
                  <img
                    src={resultImage}
                    alt="16x16 Mesh-Warped Outfit Fit"
                    className="absolute inset-0 h-full w-full object-contain pointer-events-none"
                  />

                  {/* Left Layer: Original Photo Clipped to splitPct */}
                  <div
                    className="absolute inset-0 overflow-hidden pointer-events-none"
                    style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
                  >
                    <img
                      src={personPhoto}
                      alt="Original Input Photo"
                      className="h-full w-full object-contain"
                    />
                  </div>

                  {/* Labels */}
                  <span className="pointer-events-none absolute top-3 left-3 bg-black/80 px-2.5 py-1 font-mono text-[9px] tracking-[0.2em] text-[#C0C0C5] border border-white/10">
                    BEFORE // ORIGINAL
                  </span>
                  <span className="pointer-events-none absolute top-3 right-3 bg-[#E63242] px-2.5 py-1 font-mono text-[9px] font-bold tracking-[0.2em] text-[#F3F1EC]">
                    AFTER // 16×16 MESH FIT
                  </span>

                  {/* Draggable Crimson Divider Line & Handle */}
                  <div
                    className="pointer-events-none absolute top-0 bottom-0 w-[2px] bg-[#E63242] shadow-[0_0_16px_rgba(230,50,66,0.85)]"
                    style={{ left: `${splitPct}%` }}
                  >
                    <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#E63242] bg-[#080808] text-[#F3F1EC] shadow-xl">
                      <ArrowLeftRight className="h-4 w-4 text-[#E63242]" />
                    </div>
                  </div>
                </div>
              ) : (
                /* Clean Original Photo */
                <div className="relative h-[560px] w-full flex items-center justify-center bg-[#080808]">
                  <img
                    src={personPhoto}
                    alt="Fitting Subject"
                    className="h-full w-full object-contain"
                  />
                </div>
              )}

              {/* Animated Crimson Laser Body-Scan Sweep (900ms) */}
              {scanning && (
                <div className="absolute inset-0 z-30 bg-black/55 backdrop-blur-[2px] flex flex-col items-center justify-center">
                  <motion.div
                    animate={{ top: ['6%', '92%', '6%'] }}
                    transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
                    className="absolute inset-x-0 h-[3px] bg-[#E63242] shadow-[0_0_24px_#E63242]"
                  />
                  <div className="border border-[#E63242] bg-[#080808]/95 px-6 py-4 text-center space-y-2">
                    <ScanLine className="mx-auto h-6 w-6 text-[#E63242] animate-pulse" />
                    <p className="font-mono text-xs font-bold tracking-[0.2em] text-[#F3F1EC]">
                      {SCAN_MESSAGES[scanStep]}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Pass 5: Real-Time Manual Micro-Tune Sliders (60fps) */}
            <div className="border border-[#202028] bg-[#111114] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-[#D6C9A7]">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-[#E63242]" />
                  MICRO-TUNE MESH CALIBRATION (60FPS)
                </span>
                <span className="font-mono text-[10px] text-[#77777D]">
                  {subject?.telemetry.handsInFrontOfTorso ? 'HAND OCCLUSION: ON' : 'SILHOUETTE LOCKED'}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 font-mono text-[10px]">
                <label className="space-y-1.5">
                  <div className="flex justify-between text-[#C0C0C5]">
                    <span>FIT SCALE</span>
                    <span className="text-[#E63242]">{sliders.fitScale.toFixed(2)}×</span>
                  </div>
                  <input
                    type="range"
                    min={0.8}
                    max={1.35}
                    step={0.01}
                    value={sliders.fitScale}
                    onChange={(e) =>
                      setSliders((p) => ({ ...p, fitScale: Number(e.target.value) }))
                    }
                    className="w-full accent-[#E63242] cursor-pointer"
                  />
                </label>

                <label className="space-y-1.5">
                  <div className="flex justify-between text-[#C0C0C5]">
                    <span>VERT DROP</span>
                    <span className="text-[#E63242]">{sliders.verticalDrop}px</span>
                  </div>
                  <input
                    type="range"
                    min={-80}
                    max={80}
                    step={2}
                    value={sliders.verticalDrop}
                    onChange={(e) =>
                      setSliders((p) => ({ ...p, verticalDrop: Number(e.target.value) }))
                    }
                    className="w-full accent-[#E63242] cursor-pointer"
                  />
                </label>

                <label className="space-y-1.5">
                  <div className="flex justify-between text-[#C0C0C5]">
                    <span>HORIZ SHIFT</span>
                    <span className="text-[#E63242]">{sliders.horizontalShift}px</span>
                  </div>
                  <input
                    type="range"
                    min={-80}
                    max={80}
                    step={2}
                    value={sliders.horizontalShift}
                    onChange={(e) =>
                      setSliders((p) => ({ ...p, horizontalShift: Number(e.target.value) }))
                    }
                    className="w-full accent-[#E63242] cursor-pointer"
                  />
                </label>

                <label className="space-y-1.5">
                  <div className="flex justify-between text-[#C0C0C5]">
                    <span>TILT</span>
                    <span className="text-[#E63242]">{sliders.shoulderTilt}°</span>
                  </div>
                  <input
                    type="range"
                    min={-15}
                    max={15}
                    step={0.5}
                    value={sliders.shoulderTilt}
                    onChange={(e) =>
                      setSliders((p) => ({ ...p, shoulderTilt: Number(e.target.value) }))
                    }
                    className="w-full accent-[#E63242] cursor-pointer"
                  />
                </label>

                <label className="space-y-1.5">
                  <div className="flex justify-between text-[#C0C0C5]">
                    <span>SHADOW</span>
                    <span className="text-[#E63242]">{Math.round(sliders.shadowDepth * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={sliders.shadowDepth}
                    onChange={(e) =>
                      setSliders((p) => ({ ...p, shadowDepth: Number(e.target.value) }))
                    }
                    className="w-full accent-[#E63242] cursor-pointer"
                  />
                </label>
              </div>
            </div>

            {/* Bottom Stage Actions */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                disabled={scanning || !personPhoto}
                onClick={handleFitOutfitOnModel}
                className="flex-1 inline-flex items-center justify-center gap-2.5 bg-[#E63242] py-4 px-6 font-mono text-xs font-bold tracking-[0.2em] text-[#F3F1EC] hover:bg-[#c82332] disabled:opacity-50 transition-colors cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                {scanning ? 'SCANNING ANATOMY...' : 'FIT OUTFIT ON MODEL'}
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-2 border border-[#2b2b34] bg-[#111114] px-5 py-4 font-mono text-xs tracking-[0.16em] text-[#C0C0C5] hover:border-[#E63242] cursor-pointer"
              >
                <Upload className="h-4 w-4" />
                UPLOAD PHOTO
              </button>

              {(resultImage || personPhoto) && (
                <button
                  type="button"
                  onClick={handleDownloadFit}
                  className="inline-flex items-center justify-center gap-2 border border-[#D6C9A7]/50 bg-[#111114] px-5 py-4 font-mono text-xs tracking-[0.16em] text-[#D6C9A7] hover:border-[#E63242] cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                  DOWNLOAD FIT PNG
                </button>
              )}
            </div>
          </main>

          {/* RIGHT COLUMN: OUTFIT TELEMETRY & INSTANT BAG CHECKOUT (300px) */}
          <aside className="w-full lg:w-[300px] shrink-0 border border-[#202028] bg-[#111114] p-5 space-y-5">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <span className="font-mono text-[11px] font-bold tracking-[0.2em] text-[#F3F1EC]">
                OUTFIT TELEMETRY
              </span>
              <span className="font-pixel text-xs text-[#E63242]">
                {animaFitRating > 0 ? `${animaFitRating}%` : '--'}
              </span>
            </div>

            <div className="space-y-3">
              {(['upper', 'lower', 'headwear'] as SlotKey[]).map((slot) => {
                const p = equipped[slot];
                return (
                  <div
                    key={slot}
                    className="border border-[#22222a] bg-[#0a0a0e] p-3 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-[9px] tracking-[0.2em] text-[#77777D]">
                        {slot === 'upper'
                          ? 'SLOT A // UPPER_BODY'
                          : slot === 'lower'
                            ? 'SLOT B // LOWER_BODY'
                            : 'SLOT C // HEADWEAR'}
                      </p>
                      {p ? (
                        <p className="mt-1 font-garment text-sm text-[#F3F1EC] truncate">
                          {p.name} ({slotSizes[slot]}) · {formatINR(p.priceInr)}
                        </p>
                      ) : (
                        <p className="mt-1 font-mono text-[10px] text-[#55555e]">EMPTY SLOT</p>
                      )}
                    </div>
                    {p && (
                      <button
                        type="button"
                        onClick={() => setEquipped((prev) => ({ ...prev, [slot]: null }))}
                        aria-label={`Remove ${p.name}`}
                        className="text-[#77777D] hover:text-[#E63242] p-1 cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="space-y-2 border-t border-white/[0.08] pt-4 font-mono text-xs">
              <div className="flex justify-between text-[#77777D]">
                <span>FIT PROFILE</span>
                <span className="text-[#D6C9A7]">{fitPreference}</span>
              </div>
              <div className="flex justify-between text-[#77777D]">
                <span>ANIMA_FIT_RATING</span>
                <span className="text-[#E63242]">{animaFitRating}%</span>
              </div>
              <div className="flex justify-between border-t border-white/[0.08] pt-3 text-base font-bold text-[#F3F1EC]">
                <span>OUTFIT TOTAL</span>
                <span>{formatINR(combinedInr)}</span>
              </div>
            </div>

            <button
              type="button"
              disabled={equippedList.length === 0}
              onClick={handleAddOutfitToBag}
              className={`flex w-full items-center justify-center gap-2 py-3.5 font-mono text-[11px] font-bold tracking-[0.18em] transition-colors cursor-pointer disabled:opacity-40 ${
                addedOutfit
                  ? 'bg-[#D6C9A7] text-[#080808]'
                  : 'bg-[#E63242] text-[#F3F1EC] hover:bg-[#c82332]'
              }`}
            >
              {addedOutfit ? (
                <>
                  <Check className="h-4 w-4" />
                  OUTFIT ADDED TO BAG ✓
                </>
              ) : (
                <>
                  <ShoppingBag className="h-4 w-4" />
                  ADD EQUIPPED OUTFIT TO BAG →
                </>
              )}
            </button>

            <Link
              to="/checkout"
              className="flex w-full items-center justify-center gap-2 border border-[#2b2b34] bg-[#080808] py-3 font-mono text-[10px] tracking-[0.2em] text-[#C0C0C5] hover:border-[#E63242] hover:text-[#F3F1EC]"
            >
              PROCEED TO CHECKOUT <ArrowRight className="h-3.5 w-3.5" />
            </Link>

            {equippedList.length > 0 && (
              <button
                type="button"
                onClick={() => setEquipped({ upper: null, lower: null, headwear: null })}
                className="flex w-full items-center justify-center gap-1.5 font-mono text-[10px] text-[#77777D] hover:text-[#E63242] cursor-pointer"
              >
                <Trash2 className="h-3 w-3" /> CLEAR ALL SLOTS
              </button>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
};
