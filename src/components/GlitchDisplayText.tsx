import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface GlitchDisplayTextProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'span';
  className?: string;
  delayIndex?: number;
}

/**
 * Architectural display heading with masked viewport rise + 4.2s continuous glitch loop.
 */
export const GlitchDisplayText: React.FC<GlitchDisplayTextProps> = ({
  text,
  as: Tag = 'h2',
  className = '',
  delayIndex = 0,
}) => {
  const shouldReduceMotion = Boolean(useReducedMotion());

  return (
    <Tag
      data-text={text}
      style={{ '--glitch-delay': `${delayIndex * 0.6}s` } as React.CSSProperties}
      className={`glitch-loop-heading ${className}`}
    >
      <motion.span
        initial={shouldReduceMotion ? false : { opacity: 0, y: 14, filter: 'blur(6px)' }}
        whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{
          duration: shouldReduceMotion ? 0 : 0.52,
          delay: shouldReduceMotion ? 0 : delayIndex * 0.06,
          ease: [0.16, 1, 0.3, 1],
        }}
        className="inline-block"
      >
        {text}
      </motion.span>
    </Tag>
  );
};
