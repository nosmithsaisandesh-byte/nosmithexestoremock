import React from 'react';
import type { ColorOption } from '../types';

interface ColourSelectorProps {
  colors: ColorOption[];
  selected: ColorOption;
  onSelect: (color: ColorOption) => void;
}

export const ColourSelector: React.FC<ColourSelectorProps> = ({ colors, selected, onSelect }) => {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.22em] text-[#B8B8B8] uppercase">
        <span>
          COLOURWAY: <span className="text-[#F2F0ED] font-bold">{selected.name}</span>
        </span>
        <span className="text-[#D5C9BA]">[{selected.code}]</span>
      </div>

      <div className="flex flex-wrap gap-2.5">
        {colors.map((color) => {
          const active = color.code === selected.code;
          return (
            <button
              key={color.code}
              type="button"
              onClick={() => onSelect(color)}
              className={`inline-flex items-center gap-2 border px-3 py-2 font-mono text-[11px] tracking-[0.14em] transition-all cursor-pointer ${
                active
                  ? 'border-[#8D2338] bg-[#390D19]/75 text-[#F2F0ED]'
                  : 'border-[rgba(213,201,186,0.18)] bg-[#080808] text-[#B8B8B8] hover:border-[#D5C9BA]'
              }`}
            >
              <span
                className="h-3.5 w-3.5 rounded-full border border-white/25"
                style={{ backgroundColor: color.hex }}
              />
              <span>{color.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
