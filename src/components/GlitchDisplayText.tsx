import React from 'react';
import { KineticHeading } from './KineticHeading';

interface GlitchDisplayTextProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'span';
  className?: string;
  delayIndex?: number;
}

/**
 * Architectural display heading powered by KineticHeading
 * (Oxblood/Silver geometric leading bar + masked upward reveal + 5s specular sweep).
 */
export const GlitchDisplayText: React.FC<GlitchDisplayTextProps> = ({
  text,
  as = 'h2',
  className = '',
  delayIndex = 0,
}) => {
  return (
    <KineticHeading text={text} as={as} className={className} delayIndex={delayIndex} />
  );
};
