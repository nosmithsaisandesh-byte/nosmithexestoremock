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
 * Angular N/EX three-stroke architectural monogram (Brushed Silver & Oxblood).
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
    ? '#F2F0ED'
    : redAccent
      ? '#8D2338'
      : `url(#${chromeGradId})`;
  const strokeSecondary = monochrome ? '#B8B8B8' : `url(#${slashGradId})`;
  const accentColor = monochrome ? '#D5C9BA' : '#8D2338';

  return (
    <motion.svg
      viewBox="0 0 112 72"
      height={height}
      width={(height * 112) / 72}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="N/EX Monogram"
      whileHover={shouldReduceMotion ? undefined : { scale: 1.04 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
    >
      <defs>
        <linearGradient id={chromeGradId} x1="0" y1="0" x2="112" y2="72" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F2F0ED" />
          <stop offset="40%" stopColor="#B8B8B8" />
          <stop offset="72%" stopColor="#76767C" />
          <stop offset="100%" stopColor="#F2F0ED" />
        </linearGradient>
        <linearGradient id={slashGradId} x1="20" y1="8" x2="88" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F2F0ED" />
          <stop offset="55%" stopColor="#B8B8B8" />
          <stop offset="100%" stopColor="#626269" />
        </linearGradient>
      </defs>

      {/* Oxblood under-blade accent (subtle kinetic morph when animated) */}
      <motion.polygon
        points="10,65 38,53 84,18 68,18 28,50 4,68"
        fill={accentColor}
        opacity={monochrome ? 0.5 : 0.96}
        animate={
          shouldReduceMotion
            ? undefined
            : {
                points: [
                  '10,65 38,53 84,18 68,18 28,50 4,68',
                  '14,62 44,49 90,14 70,16 30,48 6,66',
                  '10,65 38,53 84,18 68,18 28,50 4,68',
                ],
              }
        }
        transition={{ duration: 5.5, repeat: Infinity, ease: [0.22, 1, 0.36, 1] }}
      />
      {/* Stroke 1: Left angular pillar */}
      <polygon points="22,12 36,12 20,60 6,60" fill={strokePrimary} />
      {/* Stroke 2: Diagonal cross-bridge */}
      <polygon points="34,12 46,12 72,54 60,54" fill={strokeSecondary} />
      {/* Stroke 3: Right angular wing-pillar */}
      <polygon points="74,12 104,6 92,16 78,60 64,60" fill={strokePrimary} />
      {/* Oxblood suture tick */}
      <motion.polygon
        points="56,36 96,24 88,31 54,42"
        fill={accentColor}
        animate={
          shouldReduceMotion
            ? undefined
            : {
                points: [
                  '56,36 96,24 88,31 54,42',
                  '52,37 100,21 90,29 52,41',
                  '56,36 96,24 88,31 54,42',
                ],
              }
        }
        transition={{ duration: 5.5, repeat: Infinity, ease: [0.22, 1, 0.36, 1] }}
      />
    </motion.svg>
  );
};

export const CustomWordmarkSvg: React.FC<{
  height?: number;
  monochrome?: boolean;
  ghost?: boolean;
  className?: string;
}> = ({ height = 28, monochrome = false, ghost = false, className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const gradId = `word-chrome-${uid}`;
  const mainFill = ghost
    ? 'rgba(213, 201, 186, 0.065)'
    : monochrome
      ? '#F2F0ED'
      : `url(#${gradId})`;
  const exeFill = ghost
    ? 'rgba(141, 35, 56, 0.16)'
    : monochrome
      ? '#B8B8B8'
      : '#8D2338';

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
          <stop offset="0%" stopColor="#F2F0ED" />
          <stop offset="42%" stopColor="#B8B8B8" />
          <stop offset="72%" stopColor="#7C7C84" />
          <stop offset="100%" stopColor="#F2F0ED" />
        </linearGradient>
      </defs>

      <g transform="skewX(-8) translate(16, 4)">
        <path d="M0 74 L12 8 L26 8 L42 50 L50 8 L63 8 L51 74 L37 74 L21 32 L13 74 Z" fill={mainFill} />
        <path d="M75 18 L86 8 L120 8 L128 18 L119 64 L108 74 L74 74 L66 64 Z M85 21 L79 61 L104 61 L110 21 Z" fill={mainFill} fillRule="evenodd" />
        <path d="M142 8 L194 8 L191 21 L153 21 L151 34 L187 34 L192 42 L187 64 L177 74 L128 74 L131 61 L172 61 L175 47 L139 47 L134 39 Z" fill={mainFill} />
        <path d="M204 74 L216 8 L234 8 L244 43 L264 8 L282 8 L270 74 L257 74 L266 28 L245 64 L236 64 L226 28 L217 74 Z" fill={mainFill} />
        <path d="M294 8 L310 8 L298 74 L282 74 Z" fill={mainFill} />
        <path d="M318 8 L374 8 L371 21 L352 21 L342 74 L327 74 L337 21 L315 21 Z" fill={mainFill} />
        <path d="M380 8 L395 8 L390 34 L418 34 L423 8 L438 8 L426 74 L411 74 L416 47 L388 47 L383 74 L368 74 Z" fill={mainFill} />

        <polygon points="444,61 459,61 456,74 441,74" fill={exeFill} />
        <path d="M472 8 L522 8 L519 21 L485 21 L483 34 L513 34 L511 46 L481 46 L479 61 L514 61 L511 74 L460 74 Z" fill={exeFill} />
        <path d="M532 8 L549 8 L560 30 L579 8 L596 8 L569 40 L585 74 L568 74 L556 49 L534 74 L517 74 L547 40 Z" fill={exeFill} />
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
        <span className="font-mono text-[10px] tracking-[0.26em] text-[#B8B8B8] uppercase">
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
          <span className="mt-1 font-mono text-[9px] tracking-[0.3em] text-[#B8B8B8] uppercase">
            NOT MADE TO FIT IN.
          </span>
        )}
      </span>
    </span>
  );
};

export default BrandLogo;
