import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { KineticHeading } from './KineticHeading';

const TOTAL_FRAMES = 192;

function frameUrl(idx: number): string {
  const num = String(Math.max(1, Math.min(TOTAL_FRAMES, idx + 1))).padStart(4, '0');
  return `/assets/video/creator-frames/frame_${num}.webp`;
}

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

  useEffect(() => {
    let cancelled = false;
    let queueTimer = 0;

    const loadIndex = (i: number) => {
      if (cancelled || framesRef.current[i]) return;
      const img = new Image();
      img.decoding = 'async';
      img.src = frameUrl(i);
      img.onload = () => {
        if (!cancelled) framesRef.current[i] = img;
      };
    };

    // Always seed opening frames immediately so the sticky stage never shows a blank canvas
    [18, 24, 48, 72, 96, 120, 144, 168, TOTAL_FRAMES - 1].forEach(loadIndex);

    // Stream remaining frames gently only once section nears viewport
    const el = wrapperRef.current;
    const startBatchLoad = () => {
      const remaining: number[] = [];
      for (let i = 0; i < TOTAL_FRAMES; i++) {
        if (!framesRef.current[i]) remaining.push(i);
      }
      let cursor = 0;
      const pump = () => {
        if (cancelled || cursor >= remaining.length) return;
        const end = Math.min(remaining.length, cursor + 4);
        for (; cursor < end; cursor++) loadIndex(remaining[cursor]);
        queueTimer = window.setTimeout(pump, 60);
      };
      pump();
    };

    let io: IntersectionObserver | null = null;
    if (el && typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            startBatchLoad();
            io?.disconnect();
          }
        },
        { rootMargin: '900px 0px' }
      );
      io.observe(el);
    }

    return () => {
      cancelled = true;
      window.clearTimeout(queueTimer);
      io?.disconnect();
    };
  }, []);

  useEffect(() => {
    let rafId = 0;
    let targetP = 0;
    let currentP = 0;
    let lastDrawnFrame = -1;

    const updateTarget = () => {
      const wrap = wrapperRef.current;
      if (!wrap) return;
      const rect = wrap.getBoundingClientRect();
      const vh = window.innerHeight;
      const scrollable = Math.max(1, rect.height - vh);
      targetP = Math.max(0, Math.min(1, -rect.top / scrollable));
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
        drawW = pw * 1.11;
        drawH = (pw / imgAspect) * 1.11;
      } else {
        drawH = ph * 1.11;
        drawW = ph * imgAspect * 1.11;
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

      const minVisualFrame = 18;
      const frameIdx = Math.min(
        TOTAL_FRAMES - 1,
        Math.max(minVisualFrame, Math.round(minVisualFrame + currentP * (TOTAL_FRAMES - 1 - minVisualFrame)))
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

  const isCreator = mode === 'creator';

  return (
    <section
      id="creator"
      ref={wrapperRef}
      aria-label={isCreator ? 'NOSMITH.EXE Creator Cinema' : 'NOSMITH.EXE Nocturnal Editorial'}
      className="relative h-[400vh] w-full bg-[#080808] text-[#F2F0ED]"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-[#080808]">
        <canvas ref={canvasRef} className="pointer-events-none block h-full w-full" />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 100% 100%, #080808 0%, #080808 10%, transparent 24%), radial-gradient(circle at 50% 45%, transparent 46%, #080808 92%), linear-gradient(to bottom, #080808 0%, transparent 14%, transparent 84%, #080808 100%)',
          }}
        />

        {/* Top Telemetry */}
        <div className="pointer-events-none absolute top-20 left-4 sm:left-8 z-20 font-mono text-[10px] tracking-[0.26em] text-[#B8B8B8]">
          <span className="text-[#8D2338] font-medium">
            {isCreator ? 'CREATOR // LOC-IN / GEOSCOUT' : '04 // NOCTURNAL CREATOR CINEMA'}
          </span>
          <span className="ml-3 hidden sm:inline text-[#D5C9BA]">
            CREATOR // NOSMITH SAI SANDESH · HYDERABAD
          </span>
        </div>

        {/* Vertical Right-Edge Oxblood Progress Indicator */}
        <div className="pointer-events-none absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 z-20 flex flex-col items-end gap-3">
          <span className="font-pixel text-xs text-[#8D2338]">
            {String(Math.round(progress * 100)).padStart(2, '0')}%
          </span>
          <div className="h-32 w-[1px] bg-[rgba(213,201,186,0.2)] relative">
            <div
              className="absolute top-0 left-0 w-full bg-[#8D2338]"
              style={{ height: `${progress * 100}%` }}
            />
          </div>
          <span className="font-mono text-[9px] tracking-[0.24em] text-[#B8B8B8] uppercase [writing-mode:vertical-rl]">
            SCROLL TO SCRUB FILM
          </span>
        </div>

        <AnimatePresence mode="wait">
          {activeChapter === 1 && (
            <motion.div
              key="ch1"
              initial={{ opacity: 0, y: 24, skewX: -4, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, skewX: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -12, transition: { duration: 0.18 } }}
              transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute left-4 right-4 sm:left-12 sm:right-auto bottom-16 sm:bottom-24 z-20 max-w-3xl"
            >
              <p className="font-mono text-[10px] tracking-[0.24em] text-[#D5C9BA]">
                CREATOR // NOSMITH SAI SANDESH · HYDERABAD
              </p>
              <div className="mt-1">
                <KineticHeading
                  text="NOSMITH.EXE // SYSTEM ARCHITECT"
                  as="h2"
                  delayIndex={0}
                  immediate
                  className="font-syne text-2xl sm:text-4xl lg:text-5xl uppercase leading-[0.95] text-[#F2F0ED]"
                />
              </div>
              <p className="mt-3 font-sans-body text-sm sm:text-base leading-relaxed text-[#D5C9BA] bg-[#080808] p-4 border border-[rgba(213,201,186,0.16)] border-l-2 border-l-[#8D2338]">
                Beyond independent underground streetwear, Nosmith builds high-integrity full-stack operational platforms and real-time field architectures.
              </p>
            </motion.div>
          )}

          {activeChapter === 2 && (
            <motion.div
              key="ch2"
              initial={{ opacity: 0, x: 32, skewX: -4, filter: 'blur(8px)' }}
              animate={{ opacity: 1, x: 0, skewX: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, x: -16, transition: { duration: 0.18 } }}
              transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute right-12 sm:right-20 top-1/3 z-20 max-w-md border border-[rgba(213,201,186,0.18)] border-l-2 border-l-[#8D2338] bg-[#080808] p-5 sm:p-6"
            >
              <p className="font-mono text-[10px] tracking-[0.2em] text-[#8D2338]">
                [01 // THE PROBLEM · LOC-IN / GEOSCOUT]
              </p>
              <KineticHeading
                text="01. THE PROBLEM"
                as="h3"
                delayIndex={1}
                immediate
                className="mt-2 font-garment text-2xl sm:text-3xl uppercase text-[#F2F0ED]"
              />
              <p className="mt-2 font-sans-body text-xs sm:text-sm leading-relaxed text-[#D5C9BA]">
                A financial loan consultancy relied on fragmented, paper-heavy field operations across decentralized representatives. Lead data was delayed, difficult to audit, and prone to costly submission redundancies.
              </p>
            </motion.div>
          )}

          {activeChapter === 3 && (
            <motion.div
              key="ch3"
              initial={{ opacity: 0, x: -32, skewX: 4, filter: 'blur(8px)' }}
              animate={{ opacity: 1, x: 0, skewX: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, x: 16, transition: { duration: 0.18 } }}
              transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute left-4 sm:left-12 top-1/3 z-20 max-w-md border border-[rgba(213,201,186,0.18)] border-l-2 border-l-[#8D2338] bg-[#390D19]/80 p-5 sm:p-6"
            >
              <p className="font-mono text-[10px] tracking-[0.2em] text-[#B8B8B8]">
                [02 // PIPELINE · END-TO-END ARCHITECTURE]
              </p>
              <KineticHeading
                text="02. END-TO-END WORKFLOW ARCHITECTURE"
                as="h3"
                delayIndex={2}
                immediate
                className="mt-2 font-garment text-2xl sm:text-3xl uppercase text-[#F2F0ED]"
              />
              <p className="mt-2 font-sans-body text-xs sm:text-sm leading-relaxed text-[#D5C9BA]">
                Designed and built an integrated digital pipeline: mobile field scouts capture applicant data with verified geo-coordinates, feeding directly into a role-gated distributor Requests workspace for instant verification and automated underwriting triage.
              </p>
            </motion.div>
          )}

          {activeChapter === 4 && (
            <motion.div
              key="ch4"
              initial={{ opacity: 0, y: 24, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -12, transition: { duration: 0.18 } }}
              transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-auto absolute inset-x-4 bottom-12 sm:bottom-16 z-20 mx-auto max-w-2xl text-center bg-[#080808] border border-[rgba(213,201,186,0.2)] p-6"
            >
              <p className="font-mono text-[10px] tracking-[0.22em] text-[#8D2338]">
                [03 // DELIVERABLE · WHAT NOSMITH BUILT]
              </p>
              <KineticHeading
                text="03. WHAT NOSMITH BUILT"
                as="h3"
                delayIndex={3}
                barAlign="center"
                immediate
                className="mt-2 font-garment text-2xl sm:text-3xl uppercase text-[#F2F0ED]"
              />
              <p className="mt-3 font-sans-body text-xs sm:text-sm leading-relaxed text-[#D5C9BA]">
                Full-stack responsive interface, real-time distributor verification queue, geo-tagged intake validation, and audit logging to replace manual paperwork runs with synchronous digital records.
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <Link
                  to="/shop"
                  className="bg-[#8D2338] border border-[#8D2338] px-6 py-3 font-mono text-xs font-bold tracking-[0.2em] text-[#F2F0ED] hover:bg-[#390D19] transition-colors"
                >
                  EXPLORE FULL SHOP
                </Link>
                {isCreator ? (
                  <a
                    href="https://nosmith-exe.vercel.app/"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 border border-[rgba(213,201,186,0.24)] bg-[#080808] px-6 py-3 font-mono text-xs tracking-[0.2em] text-[#F2F0ED] hover:border-[#8D2338] transition-colors"
                  >
                    PORTFOLIO SITE <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <Link
                    to="/about"
                    className="border border-[rgba(213,201,186,0.24)] bg-[#080808] px-6 py-3 font-mono text-xs tracking-[0.2em] text-[#F2F0ED] hover:border-[#8D2338] transition-colors"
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
