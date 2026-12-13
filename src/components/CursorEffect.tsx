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

  const springX = useSpring(cursorX, { stiffness: 520, damping: 40, mass: 0.45 });
  const springY = useSpring(cursorY, { stiffness: 520, damping: 40, mass: 0.45 });

  useEffect(() => {
    if (shouldReduceMotion || !enabled) return;

    const onMove = (e: MouseEvent) => {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);

      const target = e.target as HTMLElement | null;
      if (!target) return;

      const labeled = target.closest('[data-cursor]') as HTMLElement | null;
      setHoverLabel(labeled ? labeled.getAttribute('data-cursor') : null);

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
        className={`flex items-center justify-center transition-all duration-150 ${
          hoverLabel
            ? 'h-8 px-3 border border-[#8D2338] bg-[#080808]'
            : isPointer
              ? 'h-8 w-8 rounded-full border border-[#8D2338] bg-[#390D19]/35'
              : 'h-5 w-5 rounded-full border border-[#B8B8B8]/45'
        }`}
      >
        {hoverLabel ? (
          <span className="font-mono text-[9px] font-medium tracking-[0.22em] text-[#F2F0ED] uppercase whitespace-nowrap">
            {hoverLabel}
          </span>
        ) : (
          <span
            className={`h-1.5 w-1.5 rounded-full transition-colors ${
              isPointer ? 'bg-[#8D2338]' : 'bg-[#F2F0ED]'
            }`}
          />
        )}
      </div>
    </motion.div>
  );
};
