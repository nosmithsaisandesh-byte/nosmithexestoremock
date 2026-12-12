import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';

interface LoaderProps {
  onComplete?: () => void;
}

const STRIPS = Array.from({ length: 10 }, (_, i) => i);

export const Loader: React.FC<LoaderProps> = ({ onComplete }) => {
  const [visible, setVisible] = useState(
    () => typeof window !== 'undefined' && sessionStorage.getItem('nex_booted') !== '1'
  );
  const [exiting, setExiting] = useState(false);
  const [progress, setProgress] = useState(0);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!visible) {
      onComplete?.();
      return;
    }

    const start = performance.now();
    const duration = shouldReduceMotion ? 320 : 1050;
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
        }, shouldReduceMotion ? 160 : 540);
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
          {/* 10 Horizontal Alternating Slice-Glitch Strips */}
          <div className="absolute inset-0 flex flex-col">
            {STRIPS.map((idx) => (
              <motion.div
                key={idx}
                initial={{ x: '0%' }}
                animate={
                  exiting
                    ? { x: idx % 2 === 0 ? '-105%' : '105%' }
                    : { x: '0%' }
                }
                transition={{
                  duration: shouldReduceMotion ? 0.15 : 0.48,
                  delay: exiting ? idx * 0.022 : 0,
                  ease: [0.77, 0, 0.175, 1],
                }}
                className="flex-1 w-full bg-[#080808] border-b border-white/[0.02]"
              />
            ))}
          </div>

          {/* Center Pixel Telemetry & Progress Bar */}
          <motion.div
            animate={exiting ? { opacity: 0 } : { opacity: 1 }}
            transition={{ duration: 0.22 }}
            className="relative z-10 flex h-full w-full flex-col items-center justify-center px-6"
          >
            <div className="mb-3 font-pixel text-[10px] tracking-[0.35em] text-[#77777D]">
              SECTOR: ABYSS_01 // INIT_JINKI
            </div>

            <motion.div
              animate={
                shouldReduceMotion
                  ? {}
                  : { opacity: [0.85, 1, 0.45, 1], x: [0, -2, 2, 0] }
              }
              transition={{ repeat: Infinity, duration: 0.7 }}
              className="font-pixel text-2xl sm:text-4xl tracking-[0.18em] text-[#E63242]"
            >
              NOSMITH.EXE
            </motion.div>

            <div className="mt-5 w-64 max-w-full">
              <div className="h-[3px] w-full overflow-hidden bg-[#1a1a20]">
                <div
                  className="h-full bg-[#E63242] transition-all duration-75"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="mt-2 flex justify-between font-mono text-[10px] tracking-[0.22em] text-[#77777D]">
                <span>DISCARDED // REFORGED</span>
                <span className="font-pixel text-[#F3F1EC]">
                  {String(progress).padStart(3, '0')}%
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
