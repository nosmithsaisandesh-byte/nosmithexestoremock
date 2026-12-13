import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Expand } from 'lucide-react';
import type { ProductAngle } from '../types';

interface ProductViewerProps {
  angles: ProductAngle[];
  productName: string;
}

export const ProductViewer: React.FC<ProductViewerProps> = ({ angles, productName }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);

  const safeIndex = activeIndex < angles.length ? activeIndex : 0;
  const activeAngle = angles[safeIndex] ?? angles[0];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + angles.length) % angles.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % angles.length);
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Main Interactive Frame */}
      <div className="relative aspect-[3/4] w-full overflow-hidden border border-[rgba(213,201,186,0.18)] bg-[#0c0c10]">
        <AnimatePresence mode="wait">
          <motion.img
            key={activeAngle.src + safeIndex}
            src={activeAngle.src}
            alt={`${productName} — ${activeAngle.label}`}
            initial={{ opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: zoomed ? 1.45 : 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
            onClick={() => setZoomed((z) => !z)}
            className={`h-full w-full object-cover transition-transform duration-300 ${
              zoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
            }`}
          />
        </AnimatePresence>

        {/* Angle telemetry tag */}
        <div className="pointer-events-none absolute top-4 left-4 flex items-center gap-2 border border-[rgba(213,201,186,0.2)] bg-[#080808] px-3 py-1.5 font-mono text-[10px] tracking-[0.22em] text-[#F2F0ED]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#8D2338]" />
          <span>{activeAngle.label.toUpperCase()}</span>
          <span className="text-[#B8B8B8]">
            {String(safeIndex + 1).padStart(2, '0')}/{String(angles.length).padStart(2, '0')}
          </span>
        </div>

        {/* Zoom button */}
        <button
          type="button"
          onClick={() => setZoomed((z) => !z)}
          aria-label={zoomed ? 'Reset zoom' : 'Zoom garment detail'}
          className="absolute top-4 right-4 border border-[rgba(213,201,186,0.2)] bg-[#080808] p-2 text-[#B8B8B8] hover:border-[#8D2338] hover:text-[#F2F0ED] cursor-pointer"
        >
          <Expand className="h-4 w-4" />
        </button>

        {/* Left / Right angle navigation */}
        {angles.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous garment angle"
              className="absolute left-3 top-1/2 -translate-y-1/2 border border-[rgba(213,201,186,0.2)] bg-[#080808] p-2 text-[#F2F0ED] hover:border-[#8D2338] cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next garment angle"
              className="absolute right-3 top-1/2 -translate-y-1/2 border border-[rgba(213,201,186,0.2)] bg-[#080808] p-2 text-[#F2F0ED] hover:border-[#8D2338] cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}
      </div>

      {/* Angle Thumbnails */}
      <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5">
        {angles.map((angle, idx) => (
          <button
            key={`${angle.label}-${idx}`}
            type="button"
            onClick={() => {
              setActiveIndex(idx);
              setZoomed(false);
            }}
            className={`group relative aspect-[3/4] overflow-hidden border transition-all cursor-pointer ${
              idx === safeIndex
                ? 'border-[#8D2338] ring-1 ring-[#8D2338]'
                : 'border-[rgba(213,201,186,0.16)] opacity-65 hover:opacity-100'
            }`}
          >
            <img
              src={angle.src}
              alt={angle.label}
              className="h-full w-full object-cover"
            />
            <span className="absolute inset-x-0 bottom-0 bg-[#080808]/90 px-1 py-0.5 font-mono text-[8px] tracking-wider text-[#F2F0ED] truncate">
              {angle.viewType.toUpperCase()}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};
