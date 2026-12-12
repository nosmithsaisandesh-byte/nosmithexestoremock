import React, { useState } from 'react';
import { Ruler, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Size } from '../types';

interface SizeSelectorProps {
  sizes: Size[];
  selected: Size;
  onSelect: (size: Size) => void;
}

const SIZE_CHART = [
  { size: 'XS', chest: '46"', length: '26.5"', shoulder: '22"' },
  { size: 'S', chest: '48"', length: '27.5"', shoulder: '23"' },
  { size: 'M', chest: '51"', length: '28.5"', shoulder: '24"' },
  { size: 'L', chest: '54"', length: '29.5"', shoulder: '25"' },
  { size: 'XL', chest: '57"', length: '30.5"', shoulder: '26"' },
  { size: 'XXL', chest: '60"', length: '31.5"', shoulder: '27"' },
];

export const SizeSelector: React.FC<SizeSelectorProps> = ({ sizes, selected, onSelect }) => {
  const [guideOpen, setGuideOpen] = useState(false);

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[11px] tracking-[0.22em] text-[#C0C0C5] uppercase">
          SIZE: <span className="text-[#F3F1EC] font-bold">{selected}</span>
        </span>
        <button
          type="button"
          onClick={() => setGuideOpen(true)}
          className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.2em] text-[#D6C9A7] hover:text-[#E63242] underline underline-offset-4 cursor-pointer"
        >
          <Ruler className="h-3.5 w-3.5" />
          SIZE GUIDE
        </button>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        {sizes.map((size) => {
          const active = size === selected;
          return (
            <button
              key={size}
              type="button"
              onClick={() => onSelect(size)}
              className={`border py-2.5 font-mono text-xs tracking-[0.18em] transition-all cursor-pointer ${
                active
                  ? 'border-[#E63242] bg-[#E63242] text-[#F3F1EC] font-bold'
                  : 'border-[#272730] bg-[#111114] text-[#C0C0C5] hover:border-[#C0C0C5] hover:text-[#F3F1EC]'
              }`}
            >
              {size}
            </button>
          );
        })}
      </div>

      {/* Size Guide Modal */}
      <AnimatePresence>
        {guideOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setGuideOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg border border-[#2a2a33] bg-[#0d0d10] p-6 text-[#F3F1EC]"
            >
              <div className="flex items-center justify-between border-b border-[#222229] pb-3">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.25em] text-[#E63242]">
                    SPECIFICATIONS // BOXY FIT
                  </p>
                  <h3 className="mt-1 font-heading text-lg font-bold uppercase">
                    NOSMITH.EXE SIZE MATRIX
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setGuideOpen(false)}
                  aria-label="Close size guide"
                  className="border border-[#2b2b33] p-1.5 text-[#C0C0C5] hover:text-[#F3F1EC] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="mt-3 text-xs text-[#C0C0C5]">
                All garments are cut to an intentional oversized Y2K silhouette. Measurements in
                inches (garment laid flat × 2 for chest).
              </p>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full border-collapse font-mono text-xs">
                  <thead>
                    <tr className="border-b border-[#25252d] text-[#77777D]">
                      <th className="py-2 text-left">SIZE</th>
                      <th className="py-2 text-left">CHEST</th>
                      <th className="py-2 text-left">LENGTH</th>
                      <th className="py-2 text-left">SHOULDER</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SIZE_CHART.map((row) => (
                      <tr key={row.size} className="border-b border-white/[0.05]">
                        <td className="py-2.5 font-bold text-[#E63242]">{row.size}</td>
                        <td className="py-2.5">{row.chest}</td>
                        <td className="py-2.5">{row.length}</td>
                        <td className="py-2.5">{row.shoulder}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
