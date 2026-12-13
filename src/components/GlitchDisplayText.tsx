import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface GlitchDisplayTextProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'span';
  className?: string;
  delayIndex?: number;
}

/**
 * Controlled architectural display heading with smooth masked rise on viewport entry.
 */
export const GlitchDisplayText: React.FC<GlitchDisplayTextProps> = ({
  text,
  as: Tag = 'h2',
  className = '',
  delayIndex = 0,
}) => {
  const shouldReduceMotion = Boolean(useReducedMotion());

  return (
    <Tag className={`editorial-display-heading ${className}`}>
      <motion.span
        initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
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
