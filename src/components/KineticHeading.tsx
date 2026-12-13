import React, { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';

export interface KineticHeadingProps {
  text?: string;
  children?: React.ReactNode;
  as?: 'h1' | 'h2' | 'h3' | 'span';
  className?: string;
  delayIndex?: number;
  barAlign?: 'left' | 'center';
  immediate?: boolean;
}

const EASE_ARCHITECTURAL = [0.16, 1, 0.3, 1] as const;

/**
 * Reusable OXBLOOD / OBSIDIAN heading reveal matching Loading_2.gif geometry:
 * 1. Sharp 2px #8D2338 + #B8B8B8 geometric bar wipes left-to-right across baseline (550ms).
 * 2. Masked upward slide + horizontal tracking expansion (650ms).
 * 3. Periodic specular Oxblood / Pure White sweep across glyphs every 5s.
 */
export const KineticHeading: React.FC<KineticHeadingProps> = ({
  text,
  children,
  as: Tag = 'h2',
  className = '',
  delayIndex = 0,
  barAlign = 'left',
  immediate = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: true, amount: 0.05 });
  const shouldReduceMotion = Boolean(useReducedMotion());
  const shouldShow = shouldReduceMotion || immediate || isInView;
  const content = children ?? text;
  const delay = shouldReduceMotion ? 0 : delayIndex * 0.06;

  return (
    <div ref={containerRef} className="relative inline-block max-w-full overflow-x-visible overflow-y-clip pb-2">
      <Tag className={`relative ${className}`}>
        <span className="block overflow-hidden">
          <motion.span
            initial={
              shouldReduceMotion
                ? false
                : { y: '105%', letterSpacing: '0.14em', opacity: 0 }
            }
            animate={
              shouldShow
                ? { y: '0%', letterSpacing: '0.02em', opacity: 1 }
                : { y: '105%', letterSpacing: '0.14em', opacity: 0 }
            }
            transition={{
              duration: shouldReduceMotion ? 0 : 0.65,
              delay,
              ease: EASE_ARCHITECTURAL,
            }}
            className="inline-block will-change-transform"
          >
            {content}
          </motion.span>
        </span>

        {/* Periodic 5s Oxblood / Pure White Specular Light Sweep */}
        {!shouldReduceMotion && shouldShow && (
          <motion.span
            aria-hidden="true"
            initial={{ x: '-120%', opacity: 0 }}
            animate={{ x: '130%', opacity: [0, 0.72, 0.72, 0] }}
            transition={{
              delay: delay + 0.45,
              duration: 1.25,
              repeat: Infinity,
              repeatDelay: 5.0,
              ease: EASE_ARCHITECTURAL,
            }}
            className="pointer-events-none absolute inset-y-0 left-0 w-1/3"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(141, 35, 56, 0.38) 42%, rgba(242, 240, 237, 0.3) 50%, rgba(141, 35, 56, 0.38) 58%, transparent 100%)',
            }}
          />
        )}
      </Tag>

      {/* Sharp 2px #8D2338 Oxblood & #B8B8B8 Brushed Silver Leading Bar */}
      <motion.div
        aria-hidden="true"
        initial={shouldReduceMotion ? false : { scaleX: 0 }}
        animate={shouldShow ? { scaleX: 1 } : { scaleX: 0 }}
        transition={{
          duration: shouldReduceMotion ? 0 : 0.55,
          delay,
          ease: EASE_ARCHITECTURAL,
        }}
        style={{ transformOrigin: '0% 50%' }}
        className={`mt-1.5 flex h-[2px] w-full overflow-hidden ${
          barAlign === 'center' ? 'justify-center' : ''
        }`}
      >
        <span className="h-full w-3/4 bg-[#8D2338]" />
        <span className="h-full w-1/4 bg-[#B8B8B8]/80" />
      </motion.div>
    </div>
  );
};
