import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring, useReducedMotion } from 'framer-motion';

export const CursorEffect: React.FC = () => {
  const shouldReduceMotion = useReducedMotion();
  const [enabled] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(pointer: fine)').matches : false
  );
  const [hoverLabel, setHoverLabel] = useState<string | null>(null);
  const [isPointer, setIsPointer] = useState(false);

  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);

  const springX = useSpring(cursorX, { stiffness: 500, damping: 38, mass: 0.5 });
  const springY = useSpring(cursorY, { stiffness: 500, damping: 38, mass: 0.5 });

  useEffect(() => {
    if (shouldReduceMotion || !enabled) return;

    const onMove = (e: MouseEvent) => {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);

      const target = e.target as HTMLElement | null;
      if (!target) return;

      const labeled = target.closest('[data-cursor]') as HTMLElement | null;
      if (labeled) {
        setHoverLabel(labeled.getAttribute('data-cursor'));
      } else {
        setHoverLabel(null);
      }

      const clickable = target.closest('a, button, [role="button"], input, select, textarea');
      setIsPointer(Boolean(clickable));
    };

    const onLeave = () => {
      cursorX.set(-100);
      cursorY.set(-100);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [cursorX, cursorY, enabled, shouldReduceMotion]);

  if (!enabled) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ x: springX, y: springY }}
      className="pointer-events-none fixed top-0 left-0 z-[90] -translate-x-1/2 -translate-y-1/2 hidden lg:block"
    >
      <div
        className={`flex items-center justify-center transition-all duration-200 ${
          hoverLabel
            ? 'h-12 px-3 rounded-none border border-[#E63242] bg-[#080808]/90 backdrop-blur-sm'
            : isPointer
              ? 'h-9 w-9 rounded-full border border-[#E63242] bg-[#E63242]/10'
              : 'h-6 w-6 rounded-full border border-[#C0C0C5]/40'
        }`}
      >
        {hoverLabel ? (
          <span className="font-mono text-[9px] font-bold tracking-[0.22em] text-[#F3F1EC] uppercase whitespace-nowrap">
            {hoverLabel}
          </span>
        ) : (
          <span
            className={`h-1.5 w-1.5 rounded-full transition-colors ${
              isPointer ? 'bg-[#E63242]' : 'bg-[#F3F1EC]'
            }`}
          />
        )}
      </div>
    </motion.div>
  );
};
