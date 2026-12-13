import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';

interface LoaderProps {
  onComplete?: () => void;
}

const STRIPS = Array.from({ length: 10 }, (_, i) => i);

// 6-vertex closed paths for glitch-free GPU SVG path morphing (Bar -> Hexagon -> Wing -> N/EX Slash)
const MORPH_BAR = 'M 176 44 L 184 44 L 184 100 L 184 156 L 176 156 L 176 100 Z';
const MORPH_HEX = 'M 142 64 L 180 42 L 218 64 L 218 136 L 180 158 L 142 136 Z';
const MORPH_WING = 'M 68 88 L 292 88 L 308 100 L 292 112 L 68 112 L 52 100 Z';
const MORPH_SLASH = 'M 134 52 L 154 52 L 226 148 L 204 148 L 166 96 L 134 148 Z';

export const Loader: React.FC<LoaderProps> = ({ onComplete }) => {
  const [visible, setVisible] = useState(
    () => typeof window !== 'undefined' && sessionStorage.getItem('nex_booted') !== '1'
  );
  const [exiting, setExiting] = useState(false);
  const [progress, setProgress] = useState(0);
  const shouldReduceMotion = Boolean(useReducedMotion());

  useEffect(() => {
    if (!visible) {
      onComplete?.();
      return;
    }

    const start = performance.now();
    const duration = shouldReduceMotion ? 240 : 1250;
    let frame: number;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      if (elapsed < duration) {
        frame = requestAnimationFrame(tick);
      } else {
        sessionStorage.setItem('nex_booted', '1');
        setExiting(true);
        window.setTimeout(() => {
          setVisible(false);
          onComplete?.();
        }, shouldReduceMotion ? 120 : 380);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [onComplete, shouldReduceMotion, visible]);

  return (
    <AnimatePresence>
      {visible && (
        <div
          id="ld"
          aria-hidden="true"
          className="fixed inset-0 z-[100] pointer-events-auto select-none overflow-hidden"
        >
          {/* 10 Horizontal Obsidian Wipe Strips */}
          <div className="absolute inset-0 flex flex-col">
            {STRIPS.map((idx) => (
              <motion.div
                key={idx}
                initial={{ x: '0%' }}
                animate={exiting ? { x: idx % 2 === 0 ? '-105%' : '105%' } : { x: '0%' }}
                transition={{
                  duration: shouldReduceMotion ? 0.12 : 0.38,
                  delay: exiting ? idx * 0.016 : 0,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="flex-1 w-full bg-[#080808] border-b border-[rgba(213,201,186,0.03)]"
              />
            ))}
          </div>

          {/* Center Kinetic Geometric Morph Ident (Loading.gif choreography in OXBLOOD / OBSIDIAN) */}
          <motion.div
            animate={exiting ? { opacity: 0, scale: 0.98 } : { opacity: 1, scale: 1 }}
            transition={{ duration: 0.2 }}
            className="relative z-10 flex h-full w-full flex-col items-center justify-center px-6"
          >
            <div className="w-[320px] sm:w-[380px] max-w-full">
              <svg
                viewBox="0 0 360 200"
                className="w-full h-auto overflow-visible"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                {/* Layer 1: Splitting Concentric Ring (Burgundy -> Silver -> Oxblood) */}
                {!shouldReduceMotion && (
                  <>
                    <motion.circle
                      cx="180"
                      cy="100"
                      r="52"
                      stroke="#390D19"
                      strokeWidth="12"
                      strokeDasharray="160 170"
                      initial={{ scale: 0.2, opacity: 0, rotate: -40 }}
                      animate={{
                        scale: [0.2, 1.08, 0.96, 1.35],
                        opacity: [0, 0.95, 0.8, 0],
                        rotate: [-40, 120, 240, 320],
                      }}
                      transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
                      style={{ transformOrigin: '180px 100px' }}
                    />
                    <motion.circle
                      cx="180"
                      cy="100"
                      r="44"
                      stroke="#8D2338"
                      strokeWidth="6"
                      strokeDasharray="110 180"
                      initial={{ scale: 0.15, opacity: 0, rotate: 20 }}
                      animate={{
                        scale: [0.15, 1.0, 1.18, 0.85],
                        opacity: [0, 1, 0.9, 0],
                        rotate: [20, -140, -240, -340],
                      }}
                      transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
                      style={{ transformOrigin: '180px 100px' }}
                    />
                    <motion.circle
                      cx="180"
                      cy="100"
                      r="34"
                      stroke="#B8B8B8"
                      strokeWidth="2"
                      strokeDasharray="68 150"
                      initial={{ scale: 0.25, opacity: 0, rotate: 0 }}
                      animate={{
                        scale: [0.25, 1.12, 0.92, 1.25],
                        opacity: [0, 0.85, 0.65, 0],
                        rotate: [0, 180, 300, 420],
                      }}
                      transition={{ duration: 1.08, ease: [0.22, 1, 0.36, 1] }}
                      style={{ transformOrigin: '180px 100px' }}
                    />
                  </>
                )}

                {/* Layer 2: Trailing Morphing Polygon (Oxblood ghost trail + Brushed Silver + Pure White core) */}
                <motion.path
                  d={MORPH_SLASH}
                  stroke="#8D2338"
                  strokeWidth="2.5"
                  fill="rgba(57, 13, 25, 0.55)"
                  initial={shouldReduceMotion ? { d: MORPH_SLASH, opacity: 1 } : { d: MORPH_BAR, opacity: 0.9 }}
                  animate={
                    shouldReduceMotion
                      ? { d: MORPH_SLASH, opacity: 1 }
                      : {
                          d: [MORPH_BAR, MORPH_HEX, MORPH_WING, MORPH_SLASH],
                          opacity: [0.95, 0.85, 0.75, 0.9],
                          x: [0, -6, 4, 0],
                        }
                  }
                  transition={{ duration: 1.05, times: [0, 0.32, 0.66, 1], ease: [0.22, 1, 0.36, 1] }}
                />

                <motion.path
                  d={MORPH_SLASH}
                  stroke="#B8B8B8"
                  strokeWidth="1.5"
                  fill="none"
                  initial={shouldReduceMotion ? { d: MORPH_SLASH, opacity: 1 } : { d: MORPH_BAR, opacity: 0.9 }}
                  animate={
                    shouldReduceMotion
                      ? { d: MORPH_SLASH, opacity: 1 }
                      : {
                          d: [MORPH_BAR, MORPH_HEX, MORPH_WING, MORPH_SLASH],
                          opacity: [0.9, 1, 0.9, 1],
                          x: [0, 5, -3, 0],
                        }
                  }
                  transition={{ duration: 1.0, times: [0, 0.3, 0.64, 1], ease: [0.22, 1, 0.36, 1] }}
                />

                <motion.path
                  d={MORPH_SLASH}
                  fill="#F2F0ED"
                  initial={shouldReduceMotion ? { d: MORPH_SLASH, opacity: 1 } : { d: MORPH_BAR, opacity: 1 }}
                  animate={
                    shouldReduceMotion
                      ? { d: MORPH_SLASH, opacity: 1 }
                      : {
                          d: [MORPH_BAR, MORPH_HEX, MORPH_WING, MORPH_SLASH],
                          opacity: [1, 0.92, 0.96, 1],
                        }
                  }
                  transition={{ duration: 0.95, times: [0, 0.28, 0.62, 1], ease: [0.22, 1, 0.36, 1] }}
                />

                {/* Layer 3: Expanding Horizontal Trailing Scan Bars */}
                {!shouldReduceMotion && (
                  <>
                    <motion.rect
                      x="24"
                      y="97"
                      width="312"
                      height="2"
                      fill="#8D2338"
                      initial={{ scaleX: 0, opacity: 0 }}
                      animate={{ scaleX: [0, 1, 0.35, 1], opacity: [0, 1, 0.8, 0.45] }}
                      transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
                      style={{ transformOrigin: '180px 98px' }}
                    />
                    <motion.rect
                      x="48"
                      y="103"
                      width="264"
                      height="1.5"
                      fill="#D5C9BA"
                      initial={{ scaleX: 0, opacity: 0 }}
                      animate={{ scaleX: [0, 0.85, 1, 0.6], opacity: [0, 0.85, 0.9, 0.35] }}
                      transition={{ duration: 1.1, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                      style={{ transformOrigin: '180px 103px' }}
                    />
                  </>
                )}

                {/* Layer 4: Orbiting Micro Pixel Sparks */}
                {!shouldReduceMotion &&
                  [
                    { x: 112, y: 58, c: '#F2F0ED', dx: -26, dy: -16, d: 0.1 },
                    { x: 248, y: 66, c: '#8D2338', dx: 28, dy: -12, d: 0.18 },
                    { x: 128, y: 142, c: '#D5C9BA', dx: -22, dy: 18, d: 0.24 },
                    { x: 240, y: 136, c: '#B8B8B8', dx: 24, dy: 16, d: 0.14 },
                  ].map((spark, i) => (
                    <motion.rect
                      key={i}
                      x={spark.x}
                      y={spark.y}
                      width="4"
                      height="4"
                      fill={spark.c}
                      initial={{ opacity: 0, x: 0, y: 0, scale: 0 }}
                      animate={{
                        opacity: [0, 1, 1, 0],
                        x: [0, spark.dx, spark.dx * 1.4],
                        y: [0, spark.dy, spark.dy * 1.3],
                        scale: [0, 1.2, 0.4],
                      }}
                      transition={{ duration: 0.9, delay: spark.d, ease: 'easeOut' }}
                    />
                  ))}
              </svg>
            </div>

            {/* Brand Lockup + Telemetry Bar */}
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: shouldReduceMotion ? 0 : 0.35, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="mt-1 text-center"
            >
              <div className="mb-2 font-mono text-[10px] tracking-[0.34em] text-[#B8B8B8]">
                INITIALIZING_DROP_001
              </div>
              <div className="font-display text-2xl sm:text-4xl tracking-[0.06em] text-[#F2F0ED] uppercase">
                NOSMITH<span className="text-[#8D2338]">.EXE</span>
              </div>
            </motion.div>

            <div className="mt-5 w-64 max-w-full">
              <div className="h-[1px] w-full overflow-hidden bg-[rgba(213,201,186,0.18)]">
                <div
                  className="h-full bg-[#8D2338] transition-all duration-75"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="mt-2.5 flex justify-between font-mono text-[10px] tracking-[0.22em] text-[#B8B8B8]">
                <span>ATELIER // ARCHIVE</span>
                <span className="text-[#F2F0ED]">{String(progress).padStart(3, '0')}%</span>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
