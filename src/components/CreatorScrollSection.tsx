import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { GlitchDisplayText } from './GlitchDisplayText';

const TOTAL_FRAMES = 192;

function frameUrl(idx: number): string {
  const num = String(Math.max(1, Math.min(TOTAL_FRAMES, idx + 1))).padStart(4, '0');
  return `/assets/video/creator-frames/frame_${num}.webp`;
}

type PinMode = 'before' | 'pinned' | 'after';

export interface CreatorScrollSectionProps {
  mode?: 'editorial' | 'creator';
}

export const CreatorScrollSection: React.FC<CreatorScrollSectionProps> = ({
  mode = 'editorial',
}) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const framesRef = useRef<Array<HTMLImageElement | null>>(new Array(TOTAL_FRAMES).fill(null));
  const [progress, setProgress] = useState(0);
  const [pinMode, setPinMode] = useState<PinMode>('before');

  useEffect(() => {
    let cancelled = false;

    const loadIndex = (i: number) => {
      if (cancelled || framesRef.current[i]) return;
      const img = new Image();
      img.decoding = 'async';
      img.src = frameUrl(i);
      img.onload = () => {
        if (!cancelled) framesRef.current[i] = img;
      };
    };

    for (let i = 0; i < TOTAL_FRAMES; i += 8) loadIndex(i);
    loadIndex(TOTAL_FRAMES - 1);

    const timer = window.setTimeout(() => {
      for (let i = 0; i < TOTAL_FRAMES; i++) {
        if (i % 8 !== 0 && i !== TOTAL_FRAMES - 1) loadIndex(i);
      }
    }, 60);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    let rafId = 0;
    let targetP = 0;
    let currentP = 0;
    let lastDrawnFrame = -1;
    let lastPin: PinMode = 'before';

    const updateTarget = () => {
      const wrap = wrapperRef.current;
      if (!wrap) return;
      const rect = wrap.getBoundingClientRect();
      const vh = window.innerHeight;
      const scrollable = Math.max(1, rect.height - vh);
      targetP = Math.max(0, Math.min(1, -rect.top / scrollable));

      const nextPin: PinMode =
        rect.top > 0 ? 'before' : rect.bottom < vh ? 'after' : 'pinned';
      if (nextPin !== lastPin) {
        lastPin = nextPin;
        setPinMode(nextPin);
      }
    };

    const drawFrame = (frameIdx: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      let img = framesRef.current[frameIdx];
      if (!img) {
        for (let offset = 1; offset < TOTAL_FRAMES; offset++) {
          if (frameIdx - offset >= 0 && framesRef.current[frameIdx - offset]) {
            img = framesRef.current[frameIdx - offset];
            break;
          }
          if (frameIdx + offset < TOTAL_FRAMES && framesRef.current[frameIdx + offset]) {
            img = framesRef.current[frameIdx + offset];
            break;
          }
        }
      }
      if (!img || !img.complete || img.naturalWidth === 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = Math.max(1, canvas.clientWidth);
      const ch = Math.max(1, canvas.clientHeight);
      const pw = Math.round(cw * dpr);
      const ph = Math.round(ch * dpr);
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
      }

      ctx.clearRect(0, 0, pw, ph);

      const imgAspect = img.naturalWidth / img.naturalHeight;
      const canAspect = pw / ph;
      let drawW: number;
      let drawH: number;
      if (canAspect > imgAspect) {
        drawW = pw * 1.07;
        drawH = (pw / imgAspect) * 1.07;
      } else {
        drawH = ph * 1.07;
        drawW = ph * imgAspect * 1.07;
      }
      const dx = (pw - drawW) * 0.5;
      const dy = (ph - drawH) * 0.5;

      ctx.drawImage(img, dx, dy, drawW, drawH);
      lastDrawnFrame = frameIdx;
    };

    const onResize = () => {
      lastDrawnFrame = -1;
      updateTarget();
    };

    updateTarget();
    window.addEventListener('scroll', updateTarget, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    const tick = () => {
      currentP += (targetP - currentP) * 0.18;
      setProgress(currentP);

      const frameIdx = Math.min(
        TOTAL_FRAMES - 1,
        Math.max(0, Math.round(currentP * (TOTAL_FRAMES - 1)))
      );
      if (frameIdx !== lastDrawnFrame || lastDrawnFrame === -1) {
        drawFrame(frameIdx);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', updateTarget);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const activeChapter =
    progress < 0.25 ? 1 : progress < 0.55 ? 2 : progress < 0.80 ? 3 : 4;

  const pinClass =
    pinMode === 'pinned'
      ? 'fixed inset-0 z-30'
      : pinMode === 'after'
        ? 'absolute inset-x-0 bottom-0 h-[100vh] z-20'
        : 'absolute inset-x-0 top-0 h-[100vh] z-20';

  const isCreator = mode === 'creator';

  return (
    <section
      id="creator"
      ref={wrapperRef}
      aria-label={isCreator ? 'NOSMITH.EXE Creator Cinema' : 'NOSMITH.EXE Nocturnal Editorial'}
      className="relative h-[400vh] w-full bg-[#080808] text-[#F3F1EC]"
    >
      <div className={`${pinClass} overflow-hidden bg-[#080808]`}>
        <canvas ref={canvasRef} className="pointer-events-none block h-full w-full" />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, transparent 48%, #080808 94%), linear-gradient(to bottom, #080808 0%, transparent 14%, transparent 84%, #080808 100%)',
          }}
        />

        {/* Top Telemetry */}
        <div className="pointer-events-none absolute top-20 left-4 sm:left-8 z-20 font-mono text-[10px] tracking-[0.26em] text-[#77777D]">
          <span className="text-[#E63242]">
            {isCreator ? 'ABOUT // CREATOR ARCHIVE' : '04 // NOCTURNAL EDITORIAL'}
          </span>
          <span className="ml-3 hidden sm:inline text-[#C0C0C5]">
            {isCreator ? 'NOSMITH SAI SANDESH · HYDERABAD' : 'SECTOR: ABYSS_01 // DROP_001'}
          </span>
        </div>

        {/* Vertical Right-Edge Scroll Progress Indicator */}
        <div className="pointer-events-none absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 z-20 flex flex-col items-end gap-3">
          <span className="font-pixel text-xs text-[#E63242]">
            {String(Math.round(progress * 100)).padStart(2, '0')}%
          </span>
          <div className="h-32 w-[2px] bg-[#25252e] relative">
            <div
              className="absolute top-0 left-0 w-full bg-[#E63242]"
              style={{ height: `${progress * 100}%` }}
            />
          </div>
          <span className="font-mono text-[9px] tracking-[0.24em] text-[#77777D] uppercase [writing-mode:vertical-rl]">
            SCROLL TO SCRUB FILM
          </span>
        </div>

        <AnimatePresence mode="wait">
          {activeChapter === 1 && (
            <motion.div
              key="ch1"
              initial={{ opacity: 0, y: 28, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -22, filter: 'blur(6px)' }}
              transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute left-4 sm:left-12 bottom-16 sm:bottom-24 z-20 max-w-2xl"
            >
              <p className="font-serif-editorial text-xl sm:text-2xl text-[#D6C9A7]">
                {isCreator ? 'Chapter I // Hyderabad · The Architect' : 'Chapter I // Nocturnal Emergence'}
              </p>
              <motion.h2
                initial={{ opacity: 0, letterSpacing: '0.14em', filter: 'blur(6px)' }}
                animate={{ opacity: 1, letterSpacing: '-0.02em', filter: 'blur(0px)' }}
                transition={{ duration: 0.5, delay: 0.08 }}
                className="mt-1 font-syne text-3xl sm:text-5xl lg:text-6xl uppercase leading-[0.95]"
              >
                {isCreator ? (
                  <>
                    <GlitchDisplayText
                      text="NOSMITH SAI SANDESH"
                      as="h2"
                      delayIndex={0}
                      className="font-syne text-3xl sm:text-5xl lg:text-6xl uppercase leading-[0.95]"
                    />
                    <span className="block text-base sm:text-xl font-mono text-[#E63242] mt-1 tracking-[0.18em]">
                      NOSMITH.EXE // DEVELOPER · VIDEO EDITOR · CYBERSECURITY ASPIRANT
                    </span>
                  </>
                ) : (
                  <GlitchDisplayText
                    text="FORGED IN STATIC & SCRAP"
                    as="h2"
                    delayIndex={0}
                    className="font-syne text-3xl sm:text-5xl lg:text-6xl uppercase leading-[0.95]"
                  />
                )}
              </motion.h2>
              <p className="mt-4 font-sans-body text-sm sm:text-base leading-relaxed text-[#C0C0C5] bg-[#080808]/75 p-4 backdrop-blur-md border-l-2 border-[#E63242]">
                {isCreator
                  ? '“I’m Nosmith, a developer and cybersecurity aspirant. I build web tools, customize Linux environments, and study how systems are secured in Hyderabad.”'
                  : 'NOSMITH.EXE is an independent nocturnal streetwear experiment built around exaggerated Y2K volume, enzyme-washed cottons, and scavenger-engineered silhouettes.'}
              </p>
            </motion.div>
          )}

          {activeChapter === 2 && (
            <motion.div
              key="ch2"
              initial={{ opacity: 0, x: 40, skewX: -4, filter: 'blur(8px)' }}
              animate={{ opacity: 1, x: 0, skewX: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, x: -24, filter: 'blur(6px)' }}
              transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute right-12 sm:right-20 top-1/3 z-20 max-w-md border-l-2 border-[#E63242] bg-[#111114]/88 p-5 sm:p-6 backdrop-blur-md"
            >
              <p className="font-mono text-[10px] tracking-[0.2em] text-[#E63242]">
                {isCreator
                  ? '[02 // SYS.ARCH: CACHYOS · HYPRLAND // CAELESTIA]'
                  : '[02 // HARDWARE_SPEC · ANIMA_SYNC 98.4%]'}
              </p>
              <GlitchDisplayText
                text="SYSTEMS & PRECISION CRAFT"
                as="h3"
                delayIndex={1}
                className="mt-2 font-garment text-2xl sm:text-3xl uppercase text-[#F3F1EC]"
              />
              <p className="mt-2 font-sans-body text-xs sm:text-sm leading-relaxed text-[#C0C0C5]">
                {isCreator
                  ? 'Low-luminance high-contrast command centers, Zen-kernel BORE scheduler tuning, and Linux systems hardening with auditd & systemd sandboxing.'
                  : 'Rejecting sterile minimalism in favor of raw volume, heavy-gauge 520GSM Abyssal cotton, die-cast chrome hardware, and hand-sutured crimson boro repairs.'}
              </p>
            </motion.div>
          )}

          {activeChapter === 3 && (
            <motion.div
              key="ch3"
              initial={{ opacity: 0, x: -40, skewX: 4, filter: 'blur(8px)' }}
              animate={{ opacity: 1, x: 0, skewX: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, x: 24, filter: 'blur(6px)' }}
              transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute left-4 sm:left-12 top-1/3 z-20 max-w-md border-l-2 border-[#E63242] bg-[#111114]/88 p-5 sm:p-6 backdrop-blur-md"
            >
              <p className="font-mono text-[10px] tracking-[0.2em] text-[#D6C9A7]">
                {isCreator
                  ? '[03 // VELØX COLLECTIVE · GEOSCOUT]'
                  : '[03 // SECTOR: ABYSS_01 · JINKI_CRAFT]'}
              </p>
              <GlitchDisplayText
                text={isCreator ? 'MOTION, CODE & SECURITY' : 'BUILT TO RETAIN MEMORY'}
                as="h3"
                delayIndex={2}
                className="mt-2 font-garment text-2xl sm:text-3xl uppercase text-[#F3F1EC]"
              />
              <p className="mt-2 font-sans-body text-xs sm:text-sm leading-relaxed text-[#C0C0C5]">
                {isCreator
                  ? 'Active editor within VELØX producing audio-reactive motion graphics and typographic design packages alongside security-minded web apps like Loc-in / GeoScout.'
                  : 'Inspired by the Vital Instruments of the Pit—every cargo strap, safety-pin cluster, and triple-stitched seam is constructed to age, distress, and evolve with the wearer.'}
              </p>
            </motion.div>
          )}

          {activeChapter === 4 && (
            <motion.div
              key="ch4"
              initial={{ opacity: 0, y: 28, scale: 0.96, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-auto absolute inset-x-4 bottom-12 sm:bottom-16 z-20 mx-auto max-w-2xl text-center bg-[#080808]/82 border border-white/12 p-6 backdrop-blur-md"
            >
              <p className="font-serif-editorial text-2xl sm:text-[28px] text-[#F3F1EC]">
                &ldquo;No uniform. No permission. Not made to fit in.&rdquo;
              </p>
              <p className="mt-2 font-mono text-[10px] tracking-[0.22em] text-[#D6C9A7]">
                NOSMITH.EXE // DROP_001 · EST. 2026
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <Link
                  to="/shop"
                  className="bg-[#E63242] px-6 py-3 font-mono text-xs font-bold tracking-[0.2em] text-[#F3F1EC] hover:bg-[#c82332] transition-colors"
                >
                  EXPLORE FULL SHOP
                </Link>
                {isCreator ? (
                  <a
                    href="https://nosmith-exe.vercel.app/"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 border border-[#F3F1EC] bg-[#080808]/80 px-6 py-3 font-mono text-xs tracking-[0.2em] text-[#F3F1EC] hover:border-[#E63242] hover:text-[#E63242] transition-colors"
                  >
                    PORTFOLIO SITE <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <Link
                    to="/about"
                    className="border border-[#F3F1EC] bg-[#080808]/80 px-6 py-3 font-mono text-xs tracking-[0.2em] text-[#F3F1EC] hover:border-[#E63242] hover:text-[#E63242] transition-colors"
                  >
                    MEET THE CREATOR →
                  </Link>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};
