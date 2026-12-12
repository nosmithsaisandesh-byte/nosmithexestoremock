import React, { useId } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export type LogoVariant = 'horizontal' | 'compact' | 'monochrome' | 'red-accent' | 'ghost';

interface BrandLogoProps {
  variant?: LogoVariant;
  className?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  showSlogan?: boolean;
}

const SIZE_MAP = {
  xs: { icon: 20, wordH: 18 },
  sm: { icon: 26, wordH: 22 },
  md: { icon: 34, wordH: 28 },
  lg: { icon: 46, wordH: 38 },
  xl: { icon: 60, wordH: 52 },
};

/**
 * Angular N/EX three-stroke geometric monogram.
 */
export const BrandSymbol: React.FC<{
  className?: string;
  monochrome?: boolean;
  redAccent?: boolean;
  height?: number;
}> = ({ className = '', monochrome = false, redAccent = false, height = 36 }) => {
  const uid = useId().replace(/:/g, '');
  const shouldReduceMotion = Boolean(useReducedMotion());
  const chromeGradId = `nex-chrome-${uid}`;
  const slashGradId = `nex-slash-${uid}`;

  const strokePrimary = monochrome
    ? '#F3F1EC'
    : redAccent
      ? '#E63242'
      : `url(#${chromeGradId})`;
  const strokeSecondary = monochrome ? '#C0C0C5' : `url(#${slashGradId})`;
  const accentColor = monochrome ? '#F3F1EC' : '#E63242';

  const morphTransition = {
    duration: 5,
    repeat: Infinity,
    ease: [0.22, 1, 0.36, 1] as const,
  };

  return (
    <motion.svg
      viewBox="0 0 112 72"
      height={height}
      width={(height * 112) / 72}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="N/EX Monogram"
      animate={
        shouldReduceMotion
          ? undefined
          : { skewX: [0, -5, 0], scaleX: [1, 1.06, 1] }
      }
      transition={morphTransition}
    >
      <defs>
        <linearGradient id={chromeGradId} x1="0" y1="0" x2="112" y2="72" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="38%" stopColor="#C0C0C5" />
          <stop offset="68%" stopColor="#6D6E76" />
          <stop offset="100%" stopColor="#F3F1EC" />
        </linearGradient>
        <linearGradient id={slashGradId} x1="20" y1="8" x2="88" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F3F1EC" />
          <stop offset="50%" stopColor="#A6A7AE" />
          <stop offset="100%" stopColor="#58585F" />
        </linearGradient>
      </defs>

      {/* Signal-red geometric under-blade accent (5s morph loop) */}
      <motion.polygon
        fill={accentColor}
        opacity={monochrome ? 0.45 : 0.95}
        animate={
          shouldReduceMotion
            ? { points: '10,65 38,53 84,18 68,18 28,50 4,68' }
            : {
                points: [
                  '10,65 38,53 84,18 68,18 28,50 4,68',
                  '6,66 42,50 92,14 72,14 26,48 2,69',
                  '10,65 38,53 84,18 68,18 28,50 4,68',
                ],
              }
        }
        transition={morphTransition}
      />
      {/* Stroke 1: Left angular pillar */}
      <motion.polygon
        fill={strokePrimary}
        animate={
          shouldReduceMotion
            ? { points: '22,12 36,12 20,60 6,60' }
            : {
                points: [
                  '22,12 36,12 20,60 6,60',
                  '26,11 40,11 18,61 4,61',
                  '22,12 36,12 20,60 6,60',
                ],
              }
        }
        transition={morphTransition}
      />
      {/* Stroke 2: Diagonal razor cross-bridge */}
      <motion.polygon
        fill={strokeSecondary}
        animate={
          shouldReduceMotion
            ? { points: '34,12 46,12 72,54 60,54' }
            : {
                points: [
                  '34,12 46,12 72,54 60,54',
                  '38,11 50,11 74,55 62,55',
                  '34,12 46,12 72,54 60,54',
                ],
              }
        }
        transition={morphTransition}
      />
      {/* Stroke 3: Right angular wing-pillar */}
      <motion.polygon
        fill={strokePrimary}
        animate={
          shouldReduceMotion
            ? { points: '74,12 104,6 92,16 78,60 64,60' }
            : {
                points: [
                  '74,12 104,6 92,16 78,60 64,60',
                  '78,10 108,4 96,15 76,61 62,61',
                  '74,12 104,6 92,16 78,60 64,60',
                ],
              }
        }
        transition={morphTransition}
      />
      {/* Signal-red cross-tick */}
      <motion.polygon
        fill={accentColor}
        animate={
          shouldReduceMotion
            ? { points: '56,36 96,24 88,31 54,42' }
            : {
                points: [
                  '56,36 96,24 88,31 54,42',
                  '52,35 102,21 92,29 50,43',
                  '56,36 96,24 88,31 54,42',
                ],
              }
        }
        transition={morphTransition}
      />
    </motion.svg>
  );
};

/**
 * Custom angular SVG display lettering for NOSMITH.EXE
 * Inspired by Y2K underground cyber-punk & East Asian poster angular geometry.
 */
export const CustomWordmarkSvg: React.FC<{
  height?: number;
  monochrome?: boolean;
  ghost?: boolean;
  className?: string;
}> = ({ height = 28, monochrome = false, ghost = false, className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const gradId = `word-chrome-${uid}`;
  const mainFill = ghost
    ? 'rgba(243, 241, 236, 0.075)'
    : monochrome
      ? '#F3F1EC'
      : `url(#${gradId})`;
  const exeFill = ghost
    ? 'rgba(230, 50, 66, 0.12)'
    : monochrome
      ? '#C0C0C5'
      : '#E63242';

  return (
    <svg
      viewBox="0 0 680 84"
      height={height}
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="NOSMITH.EXE"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="680" y2="84" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="42%" stopColor="#D8D8DC" />
          <stop offset="72%" stopColor="#8B8C94" />
          <stop offset="100%" stopColor="#F3F1EC" />
        </linearGradient>
      </defs>

      <g transform="skewX(-8) translate(16, 4)">
        {/* N */}
        <path d="M0 74 L12 8 L26 8 L42 50 L50 8 L63 8 L51 74 L37 74 L21 32 L13 74 Z" fill={mainFill} />
        {/* O (chamfered octagon) */}
        <path d="M75 18 L86 8 L120 8 L128 18 L119 64 L108 74 L74 74 L66 64 Z M85 21 L79 61 L104 61 L110 21 Z" fill={mainFill} fillRule="evenodd" />
        {/* S (angular cyber Z/S) */}
        <path d="M142 8 L194 8 L191 21 L153 21 L151 34 L187 34 L192 42 L187 64 L177 74 L128 74 L131 61 L172 61 L175 47 L139 47 L134 39 Z" fill={mainFill} />
        {/* M */}
        <path d="M204 74 L216 8 L234 8 L244 43 L264 8 L282 8 L270 74 L257 74 L266 28 L245 64 L236 64 L226 28 L217 74 Z" fill={mainFill} />
        {/* I */}
        <path d="M294 8 L310 8 L298 74 L282 74 Z" fill={mainFill} />
        {/* T */}
        <path d="M318 8 L374 8 L371 21 L352 21 L342 74 L327 74 L337 21 L315 21 Z" fill={mainFill} />
        {/* H */}
        <path d="M380 8 L395 8 L390 34 L418 34 L423 8 L438 8 L426 74 L411 74 L416 47 L388 47 L383 74 L368 74 Z" fill={mainFill} />

        {/* .DOT */}
        <polygon points="444,61 459,61 456,74 441,74" fill={exeFill} />

        {/* E */}
        <path d="M472 8 L522 8 L519 21 L485 21 L483 34 L513 34 L511 46 L481 46 L479 61 L514 61 L511 74 L460 74 Z" fill={exeFill} />
        {/* X */}
        <path d="M532 8 L549 8 L560 30 L579 8 L596 8 L569 40 L585 74 L568 74 L556 49 L534 74 L517 74 L547 40 Z" fill={exeFill} />
        {/* E */}
        <path d="M604 8 L654 8 L651 21 L617 21 L615 34 L645 34 L643 46 L613 46 L611 61 L646 61 L643 74 L592 74 Z" fill={exeFill} />
      </g>
    </svg>
  );
};

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'horizontal',
  className = '',
  size = 'md',
  showSlogan = false,
}) => {
  const { icon, wordH } = SIZE_MAP[size];
  const isMonochrome = variant === 'monochrome';
  const isRedAccent = variant === 'red-accent';

  if (variant === 'ghost') {
    return <CustomWordmarkSvg height={160} ghost className={className} />;
  }

  if (variant === 'compact') {
    return (
      <span className={`inline-flex items-center gap-2 select-none ${className}`}>
        <BrandSymbol height={icon} />
        <span className="font-mono text-[10px] tracking-[0.26em] text-[#C0C0C5] uppercase">
          N/EX
        </span>
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-2.5 sm:gap-3 select-none ${className}`}>
      <BrandSymbol height={icon} monochrome={isMonochrome} redAccent={isRedAccent} />
      <span className="flex flex-col leading-none">
        <CustomWordmarkSvg height={wordH} monochrome={isMonochrome} className="w-auto max-w-[190px] sm:max-w-none" />
        {showSlogan && (
          <span className="mt-1 font-mono text-[9px] tracking-[0.3em] text-[#77777D] uppercase">
            NOT MADE TO FIT IN.
          </span>
        )}
      </span>
    </span>
  );
};

export default BrandLogo;
