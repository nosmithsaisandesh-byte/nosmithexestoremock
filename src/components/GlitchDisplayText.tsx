import React from 'react';

interface GlitchDisplayTextProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'span';
  className?: string;
  delayIndex?: number;
}

export const GlitchDisplayText: React.FC<GlitchDisplayTextProps> = ({
  text,
  as: Tag = 'h2',
  className = '',
  delayIndex = 0,
}) => {
  const delaySec = `${(delayIndex * 0.6).toFixed(1)}s`;

  return (
    <Tag
      data-text={text}
      style={{ '--glitch-delay': delaySec } as React.CSSProperties}
      className={`glitch-loop-heading ${className}`}
    >
      {text}
      <span aria-hidden="true" className="glitch-scanline-bar" />
    </Tag>
  );
};
