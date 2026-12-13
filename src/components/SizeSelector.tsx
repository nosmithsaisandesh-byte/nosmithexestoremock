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
  { size: 'XS', chest: '117 cm / 46"', length: '67 cm / 26.5"', shoulder: '56 cm / 22"' },
  { size: 'S', chest: '122 cm / 48"', length: '70 cm / 27.5"', shoulder: '58 cm / 23"' },
  { size: 'M', chest: '130 cm / 51"', length: '72 cm / 28.5"', shoulder: '61 cm / 24"' },
  { size: 'L', chest: '137 cm / 54"', length: '75 cm / 29.5"', shoulder: '64 cm / 25"' },
  { size: 'XL', chest: '145 cm / 57"', length: '77 cm / 30.5"', shoulder: '66 cm / 26"' },
  { size: 'XXL', chest: '152 cm / 60"', length: '80 cm / 31.5"', shoulder: '69 cm / 27"' },
];

export const SizeSelector: React.FC<SizeSelectorProps> = ({ sizes, selected, onSelect }) => {
  const [guideOpen, setGuideOpen] = useState(false);
  const activeDims = SIZE_CHART.find((r) => r.size === selected);

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[11px] tracking-[0.22em] text-[#B8B8B8] uppercase">
          SIZE: <span className="text-[#F2F0ED] font-bold">{selected}</span>
          {activeDims && (
            <span className="ml-2 text-[#D5C9BA]">
              ({activeDims.chest.split('/')[0].trim()} CHEST)
            </span>
          )}
        </span>
        <button
          type="button"
          onClick={() => setGuideOpen(true)}
          className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.2em] text-[#D5C9BA] hover:text-[#F2F0ED] underline underline-offset-4 cursor-pointer"
        >
          <Ruler className="h-3.5 w-3.5 text-[#8D2338]" />
          FIT SPEC MATRIX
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
                  ? 'border-[#8D2338] bg-[#8D2338] text-[#F2F0ED] font-bold'
                  : 'border-[rgba(213,201,186,0.18)] bg-[#080808] text-[#D5C9BA] hover:border-[#F2F0ED]'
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
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          >
            <motion.div
              initial={{ scale: 0.97, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.97, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg border border-[rgba(213,201,186,0.24)] bg-[#080808] p-6 text-[#F2F0ED]"
            >
              <div className="flex items-center justify-between border-b border-[rgba(213,201,186,0.14)] pb-3">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.25em] text-[#8D2338]">
                    ATELIER SPECIFICATIONS // OVERSIZED FIT
                  </p>
                  <h3 className="mt-1 font-garment text-lg font-bold uppercase">
                    NOSMITH.EXE SIZE MATRIX (CM / IN)
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setGuideOpen(false)}
                  aria-label="Close size guide"
                  className="border border-[rgba(213,201,186,0.2)] p-1.5 text-[#B8B8B8] hover:border-[#8D2338] hover:text-[#F2F0ED] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="mt-3 text-xs text-[#D5C9BA]">
                Garments are graded to an exaggerated drop-shoulder Y2K block. Measurements taken
                laid flat (chest circumference × 2).
              </p>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full border-collapse font-mono text-xs">
                  <thead>
                    <tr className="border-b border-[rgba(213,201,186,0.2)] text-[#B8B8B8]">
                      <th className="py-2 text-left">SIZE</th>
                      <th className="py-2 text-left">CHEST</th>
                      <th className="py-2 text-left">LENGTH</th>
                      <th className="py-2 text-left">SHOULDER</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SIZE_CHART.map((row) => (
                      <tr key={row.size} className="border-b border-[rgba(213,201,186,0.08)]">
                        <td className="py-2.5 font-bold text-[#8D2338]">{row.size}</td>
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
